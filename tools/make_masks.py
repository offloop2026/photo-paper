#!/usr/bin/env python3
"""Generate per-word RGBA transparency masks into images/masks/ for all photos in images/originals/."""

import argparse
import json
from pathlib import Path
import re
import shutil
import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage
import torch
import torch.nn.functional as F
from transformers import (
    AutoImageProcessor,
    CLIPSegForImageSegmentation,
    CLIPSegProcessor,
    SegformerForSemanticSegmentation,
)

SEGFORMER_ID = "nvidia/segformer-b2-finetuned-ade-512-512"
CLIPSEG_ID = "CIDAS/clipseg-rd64-refined"
SUPPORTED_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}
SKIP_IMAGE_NAMES = {"paper-texture.jpg"}

ROOT_DIR = Path(__file__).resolve().parent.parent
WORDS_PATH = ROOT_DIR / "words.json"
IMAGES_DIR = ROOT_DIR / "images"
ORIGINALS_DIR = IMAGES_DIR / "originals"
MASKS_DIR = IMAGES_DIR / "masks"
MANIFEST_PATH = MASKS_DIR / "manifest.json"
# 사이트에 쓰는 사진 크기(긴 변). 이 크기로 줄여서 AI를 돌리고 마스크도 이 크기로 저장 → 빠르고 가벼움
MAX_SIDE = 2400


def natural_key(path: Path):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", path.name)]


def find_sky_class_id(id2label: dict) -> int:
    for idx, label in id2label.items():
        if str(label).strip().lower() == "sky":
            return int(idx)
    raise RuntimeError(f"Could not find 'sky' label in model id2label: {id2label}")


def remove_small_components(mask: np.ndarray, min_pixels: int) -> np.ndarray:
    labeled, count = ndimage.label(mask)
    if count == 0:
        return mask
    sizes = np.bincount(labeled.ravel())
    keep = sizes >= min_pixels
    keep[0] = False
    return keep[labeled]


def clean_binary_mask(raw_mask: np.ndarray) -> np.ndarray:
    h, w = raw_mask.shape
    min_pixels = max(64, int(h * w * 0.0005))
    struct = np.ones((5, 5), dtype=bool)

    cleaned = ndimage.binary_opening(raw_mask, structure=struct)
    cleaned = ndimage.binary_closing(cleaned, structure=struct)
    cleaned = remove_small_components(cleaned, min_pixels)

    non_mask = remove_small_components(~cleaned, min_pixels)
    return ~non_mask


def refine_region(mask, rgb, grow=0.5, min_area=0.3, close_px=0):
    """AI가 잡은 영역(mask)에서 출발해, 밝기가 비슷하고 매끈하게 이어진 부분까지 넓힘.
    grow: 0이면 넓히지 않음, 1에 가까울수록 더 어두운 곳까지 넓힘.
    min_area: 이 % 보다 작은 조각은 오인식으로 보고 지움."""
    h, w = mask.shape
    lum = (0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]) / 255.0
    # 작은 오인식 조각 제거
    lab, n = ndimage.label(mask)
    if n:
        sizes = ndimage.sum(np.ones_like(lum), lab, index=np.arange(1, n + 1))
        keep = np.zeros(n + 1, bool)
        keep[1:] = sizes >= h * w * min_area / 100.0
        mask = keep[lab]
    if grow <= 0 or not mask.any():
        return mask
    seed_l = lum[mask]
    lo = np.percentile(seed_l, 10) - 0.35 * grow      # 하늘 중 어두운 쪽보다 조금 더 어두운 곳까지
    # 매끈한 곳(무늬·윤곽이 적은 곳)만: 국소 밝기 변화가 작을 것
    sm = ndimage.uniform_filter(lum, 9)
    var = ndimage.uniform_filter(lum * lum, 9) - sm * sm
    smooth = var < (0.004 + 0.01 * grow)
    cand = (lum >= lo) & smooth | mask
    lab, n = ndimage.label(cand)
    hit = np.unique(lab[mask]); hit = hit[hit > 0]
    grown = np.isin(lab, hit)
    grown = ndimage.binary_opening(grown, np.ones((3, 3)))
    # 하늘 안의 작은 구멍(새, 전선 틈 등) 메우기
    holes = ndimage.binary_fill_holes(grown) & ~grown
    hl, hn = ndimage.label(holes)
    if hn:
        hs = ndimage.sum(np.ones_like(lum), hl, index=np.arange(1, hn + 1))
        small = np.zeros(hn + 1, bool); small[1:] = hs < h * w * 0.002
        grown |= small[hl]
    return grown | mask


def ensure_originals() -> list[Path]:
    ORIGINALS_DIR.mkdir(parents=True, exist_ok=True)
    existing = [
        p
        for p in ORIGINALS_DIR.iterdir()
        if p.is_file() and not p.name.startswith(".") and p.suffix.lower() in SUPPORTED_EXTS
    ]
    if not existing:
        for p in IMAGES_DIR.iterdir():
            if (
                p.is_file()
                and not p.name.startswith(".")
                and p.name not in SKIP_IMAGE_NAMES
                and p.suffix.lower() in SUPPORTED_EXTS
            ):
                shutil.move(str(p), str(ORIGINALS_DIR / p.name))
        existing = [
            p
            for p in ORIGINALS_DIR.iterdir()
            if p.is_file() and not p.name.startswith(".") and p.suffix.lower() in SUPPORTED_EXTS
        ]
    return sorted(existing, key=natural_key)


def make_web_copy(src: Path, rgba: Image.Image, force: bool) -> None:
    """images/ 에 사이트용 사본(긴 변 MAX_SIDE)이 없으면 만들어 둔다. 원본은 건드리지 않음."""
    has_alpha = np.array(rgba)[:, :, 3].min() < 255
    ext = ".png" if has_alpha or src.suffix.lower() == ".png" else ".jpg"
    out = IMAGES_DIR / f"{src.stem}{ext}"
    if out.exists() and not force:
        return
    if ext == ".png":
        rgba.save(out, format="PNG", optimize=True)
    else:
        rgba.convert("RGB").save(out, format="JPEG", quality=86, optimize=True, progressive=True)
    print(f"  web copy -> {out.relative_to(ROOT_DIR)}", flush=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="사진마다 단어별 투명화 마스크를 AI로 만듭니다.")
    parser.add_argument("--force", action="store_true", help="이미 마스크가 있는 사진도 다시 만듦")
    parser.add_argument("--only", nargs="*", default=None, help="이 이름의 사진만 처리 (예: --only photo-10)")
    args = parser.parse_args()

    words = json.loads(WORDS_PATH.read_text(encoding="utf-8"))
    sources = ensure_originals()
    if not sources:
        print(f"No source photos found in {ORIGINALS_DIR}")
        return

    MASKS_DIR.mkdir(parents=True, exist_ok=True)
    needs_sky = any(w["id"] == "sky" for w in words)
    needs_clipseg = any(w["id"] != "sky" for w in words)

    seg_processor = seg_model = sky_id = None
    if needs_sky:
        print(f"Loading SegFormer: {SEGFORMER_ID}", flush=True)
        seg_processor = AutoImageProcessor.from_pretrained(SEGFORMER_ID)
        seg_model = SegformerForSemanticSegmentation.from_pretrained(SEGFORMER_ID)
        seg_model.eval()
        sky_id = find_sky_class_id(seg_model.config.id2label)

    clip_processor = clip_model = None
    if needs_clipseg:
        print(f"Loading CLIPSeg: {CLIPSEG_ID}", flush=True)
        clip_processor = CLIPSegProcessor.from_pretrained(CLIPSEG_ID)
        clip_model = CLIPSegForImageSegmentation.from_pretrained(CLIPSEG_ID)
        clip_model.eval()

    manifest = {}
    if MANIFEST_PATH.exists():
        try:
            manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            manifest = {}

    if args.only:
        sources = [p for p in sources if p.stem in set(args.only)]

    def already_done(stem: str) -> bool:
        return all((MASKS_DIR / f"{stem}_{w['id']}.png").exists() for w in words)

    todo = [p for p in sources if args.force or args.only or not already_done(p.stem)]
    print(f"Generating masks for {len(todo)} photos x {len(words)} words "
          f"({len(sources) - len(todo)} already done)...\n", flush=True)

    for src in todo:
        stem = src.stem
        manifest[stem] = {}
        with Image.open(src) as im:
            rgba = ImageOps.exif_transpose(im).convert("RGBA")
        scale = min(1.0, MAX_SIDE / max(rgba.size))
        if scale < 1.0:
            rgba = rgba.resize((round(rgba.width * scale), round(rgba.height * scale)), Image.LANCZOS)
        make_web_copy(src, rgba, args.force)

        w, h = rgba.size
        orig_alpha = np.array(rgba)[:, :, 3]
        opaque_region = orig_alpha >= 16

        bg = Image.new("RGBA", (w, h), (244, 244, 242, 255))
        rgb = Image.alpha_composite(bg, rgba).convert("RGB")

        # Compute SegFormer sky probability once per photo if needed
        sky_prob = None
        if needs_sky:
            seg_inputs = seg_processor(images=rgb, return_tensors="pt")
            with torch.no_grad():
                logits = seg_model(**seg_inputs).logits
                upsampled = F.interpolate(logits, size=(h, w), mode="bilinear", align_corners=False)
                sky_prob = torch.softmax(upsampled, dim=1)[0, sky_id].cpu().numpy()

        # Run CLIPSeg in one batched forward pass for all non-sky words on this photo
        clip_probs = {}
        clip_words = [word for word in words if word["id"] != "sky"]
        if clip_words:
            prompts = [word["prompt"] for word in clip_words]
            clip_inputs = clip_processor(
                text=prompts,
                images=[rgb] * len(prompts),
                padding=True,
                return_tensors="pt",
            )
            with torch.no_grad():
                logits = clip_model(**clip_inputs).logits
                if logits.ndim == 2:
                    logits = logits.unsqueeze(0)
                logits_4d = logits.unsqueeze(1)
                upsampled = F.interpolate(logits_4d, size=(h, w), mode="bilinear", align_corners=False)
                probs = torch.sigmoid(upsampled[:, 0]).cpu().numpy()
                for idx, word in enumerate(clip_words):
                    clip_probs[word["id"]] = probs[idx]

        line_parts = [f"{stem:10s}"]
        for word in words:
            wid = word["id"]
            thresh = float(word.get("threshold", 0.5))
            prob_map = sky_prob if wid == "sky" else clip_probs[wid]
            raw_mask = (prob_map >= thresh) & opaque_region
            cleaned = clean_binary_mask(raw_mask)
            # 넓히기 보정: words.json의 grow(0~1)·min_area(%)
            cleaned = refine_region(
                cleaned,
                np.asarray(rgb, dtype=np.float32),
                grow=float(word.get("grow", 0)),
                min_area=float(word.get("min_area", 0.3)),
            ) & opaque_region
            pct = round(float(cleaned.mean() * 100.0), 2)
            manifest[stem][wid] = pct

            soft = np.clip(ndimage.gaussian_filter(cleaned.astype(np.float32), sigma=1.1), 0.0, 1.0)
            alpha = np.clip(np.round(soft * 255.0), 0, 255).astype(np.uint8)
            out_arr = np.zeros((h, w, 4), dtype=np.uint8)
            out_arr[:, :, 3] = alpha

            out_path = MASKS_DIR / f"{stem}_{wid}.png"
            Image.fromarray(out_arr, mode="RGBA").save(out_path, format="PNG", compress_level=6)
            line_parts.append(f"{wid}={pct:5.2f}%")

        print(" | ".join(line_parts), flush=True)
        # 사진 하나 끝날 때마다 기록 → 중간에 멈춰도 다음에 이어서 처리
        MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"\nSaved manifest: {MANIFEST_PATH}")


if __name__ == "__main__":
    main()

