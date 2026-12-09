/* =====================================================
   설정 — 여기만 바꾸면 됩니다
   ===================================================== */

// 사진 목록. images 폴더에 넣고 경로만 적어 주세요. (가로·세로 모두 가능)
const PHOTOS = [
  { src: "images/photo-1.png", alt: "골목과 장식 줄" },
  { src: "images/photo-2.jpg", alt: "사진 2" },
  { src: "images/photo-3.jpg", alt: "사진 3" },
  { src: "images/photo-4.jpg", alt: "사진 4" },
  { src: "images/photo-5.jpg", alt: "사진 5" },
  { src: "images/photo-6.jpg", alt: "사진 6" },
  { src: "images/photo-7.jpg", alt: "사진 7" },
  { src: "images/photo-8.jpg", alt: "사진 8" },
  { src: "images/photo-9.jpg", alt: "사진 9" },
  { src: "images/photo-10.jpg", alt: "사진 10" },
  { src: "images/photo-11.jpg", alt: "사진 11" },
  { src: "images/photo-12.jpg", alt: "사진 12" },
];

// 배경을 지운 사진의 가장자리에 남은 하얀 테두리를 자동으로 지울지
const CLEAN_WHITE_EDGES = true;
// 투명한 부분에서 얼마나 안쪽까지 정리할지 (클수록 넓게)
const EDGE_WIDTH = 8;
// 이 정도로 하얀 색까지는 완전히 지움 (0~60, 클수록 회색빛 테두리도 지움)
const WHITE_TOLERANCE = 36;

// 색지 8~10장. color(단색) 또는 texture(이미지) 중 하나.
// w, h 는 지금 보이는 사진 크기 대비 비율입니다. (0.9 이상 = 사진의 9/10 이상)
const PAPERS = [
  { texture: "images/paper-texture.jpg", w: 1.00, h: 0.95 },
  { color: "#363d41", w: 0.92, h: 1.08 },
  { color: "#567886", w: 1.10, h: 0.92 },
  { color: "#617266", w: 0.95, h: 1.00 },
  { color: "#4e5759", w: 0.90, h: 1.12 },
  { color: "#3e4b66", w: 1.15, h: 1.00 },
  { color: "#8fa3ad", w: 0.94, h: 0.94 },
  { color: "#c9cfcc", w: 1.05, h: 0.90 },
  { color: "#2a2f33", w: 0.90, h: 1.05 },
];

// 첫 줄 슬라이더를 끝까지 밀었을 때 사진 가로가 몇 칸이 될지 (작을수록 더 거칠게)
const MIN_COLUMNS = 10;

// 둘째 줄 슬라이더 = 포토샵 [필터 > 픽셀화 > 색상 하프톤]과 같은 효과
// 최대 반경: 슬라이더를 끝까지 밀었을 때의 점 반경 (원본 사진 픽셀 기준, 포토샵과 동일)
const HALFTONE_MAX_RADIUS = 20;
// 스크린 각도(도): 채널 1(R)·2(G)·3(B). RGB 사진에서는 포토샵처럼 채널 4는 쓰지 않습니다.
const HALFTONE_ANGLES = [0, 0, 0];
// 점 사이 빈 곳: "white" = 사진이 있던 자리는 흰 바탕(포토샵과 동일), 투명한 자리는 그대로 투명
//               "transparent" = 점 사이를 전부 투명하게 (점만 떠 있고 뒤의 색지가 비침)
const HALFTONE_GAP = "transparent";

// AI 단어 투명화: words.json의 단어마다 AI가 미리 만든 마스크
// (images/masks/<사진 파일 이름>_<단어 id>.png)를 써서 그 부분을 투명하게 합니다.
// 마스크는 tools/make_masks.py가 만듭니다. 사진을 추가하면 그 스크립트를 한 번 실행하세요.
const WORDS_URL = "words.json";
const MASK_DIR = "images/masks";
// 처음 열었을 때 켜져 있는 단어 → 사진마다 하늘이 자동으로 투명해짐 (끄려면 [])
const DEFAULT_WORDS = ["sky"];
// 지금 사진에서 이 면적(%)보다 작게 인식된 단어는 칩을 흐리게 표시
const WORD_MIN_AREA = 1;
// words.json을 못 읽을 때(파일을 더블클릭해서 연 경우 등) 쓰는 기본 단어
const FALLBACK_WORDS = [
  { id: "sky", label: "하늘" },
  { id: "cloud", label: "구름" },
  { id: "light", label: "빛" },
];

// 저장 버튼으로 모아 둘 화면 최대 개수 (넘으면 오래된 것부터 빠짐)
const SNAP_LIMIT = 20;

// 장소의 시간: 지금 스톡홀름에 해가 떠 있는 동안만 색지가 색을 띱니다.
const PLACE = { name: "스톡홀름", lat: 59.3293, lon: 18.0686, timeZone: "Europe/Stockholm" };
// 해의 높이(도)에 따라 색지가 그림자 지듯 어두워짐 (색은 그대로, 밝기만)
// SUN_DARK_BELOW 아래 = 가장 어둡게, SUN_BRIGHT_ABOVE 위 = 원래 밝기, 그 사이는 서서히
const SUN_DARK_BELOW = -10;
const SUN_BRIGHT_ABOVE = 5;
// 가장 어두울 때의 밝기 (0 = 완전한 검정, 1 = 원래 밝기)
const SUN_DARKEST = 0.1;
// 발표·전시 때 시간을 고정하고 싶으면 주소 뒤에 ?stockholm=12:00 처럼 붙이세요 (그곳 시각 기준)

// 타인의 흔적: 모든 방문자의 자국을 한곳(Supabase 무료 데이터베이스)에 모읍니다.
// 비워 두면 각자의 브라우저에만 남습니다. README의 "공용 흔적 켜기"를 따라 채우세요.
const SHARED = {
  url: "",      // 예: "https://abcdefgh.supabase.co"
  key: "",      // Project API keys의 anon public 키
  table: "traces",
  limit: 400,   // 사진마다 불러올 최근 자국 수
  every: 20,    // 몇 초마다 새 자국을 불러올지
};

/* ===================================================== */

const $ = (id) => document.getElementById(id);
const stage = $("stage");
const paperLayer = $("paperLayer");
const photoWrap = $("photoWrap");
const canvas = $("photoCanvas");
const ctx = canvas.getContext("2d");
const stack = $("stack");
const board = $("board");

const dragLayer = document.createElement("div");
dragLayer.className = "drag-layer";
document.body.appendChild(dragLayer);

const state = {
  index: 0,
  pixel: 0,          // 0(원본) ~ 1(최대 픽셀화)
  halftone: 0,       // 0(원본) ~ 1(최대 반경 색상 하프톤)
  images: [],
  words: [],                        // words.json 단어 목록
  active: new Set(DEFAULT_WORDS),   // 켜진 단어 id
  maskAmt: {},                      // 단어별 지금 투명화 정도 0~1 (부드러운 전환용)
  snaps: [],                        // 저장한 화면 (새것이 앞)
};

/* ---------- 사진 불러오기 & 그리기 ---------- */

const PHOTO_NATURAL_WIDTH = [];

// 사진을 불러온 뒤, 배경 지우기가 덜 된 하얀 테두리(프린지)를 정리한 사본을 만들어 씁니다.
state.images = PHOTOS.map((p, i) => {
  const img = new Image();
  img.alt = p.alt || "";
  img.onload = () => {
    PHOTO_NATURAL_WIDTH[i] = img.naturalWidth;
    state.images[i] = cleanEdges(img);
    if (i === state.index) layoutPhoto();
  };
  img.src = p.src;
  return null;
});

function cleanEdges(img) {
  // 너무 큰 사진은 긴 변 2400px로 줄여서 처리 (화면 표시에 충분)
  const scale = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const cx = c.getContext("2d", { willReadFrequently: true });
  cx.drawImage(img, 0, 0, w, h);
  if (!CLEAN_WHITE_EDGES) return c;

  let id;
  try {
    id = cx.getImageData(0, 0, w, h);
  } catch (err) {
    return c;   // file:// 로 열었을 때는 정리 없이 그대로 사용
  }
  const d = id.data;
  const n = w * h;

  // 1) 투명한 픽셀 표시
  const clear = new Uint8Array(n);
  let any = false;
  for (let p = 0; p < n; p++) if (d[p * 4 + 3] < 16) { clear[p] = 1; any = true; }
  if (!any) return c;          // 투명한 부분이 없는 사진(JPG 등)은 건드리지 않음

  // 2) 투명한 곳에서 R픽셀 이내 = 가장자리 영역 (가로·세로로 넓히기)
  const R = Math.max(2, Math.round((Math.max(w, h) / 1000) * EDGE_WIDTH));
  const tmp = new Uint8Array(n), near = new Uint8Array(n);
  for (let y = 0; y < h; y++) {
    let cnt = 0;
    const row = y * w;
    for (let x = -R; x < w; x++) {
      const add = x + R, rem = x - R - 1;
      if (add < w && clear[row + add]) cnt++;
      if (rem >= 0 && clear[row + rem]) cnt--;
      if (x >= 0) tmp[row + x] = cnt > 0 ? 1 : 0;
    }
  }
  for (let x = 0; x < w; x++) {
    let cnt = 0;
    for (let y = -R; y < h; y++) {
      const add = y + R, rem = y - R - 1;
      if (add < h && tmp[add * w + x]) cnt++;
      if (rem >= 0 && tmp[rem * w + x]) cnt--;
      if (y >= 0) near[y * w + x] = cnt > 0 ? 1 : 0;
    }
  }

  // 3) 가장자리 영역의 하얀 기운만 투명도로 바꿈 (흰색 → 투명, 어두운 색은 유지)
  const t0 = WHITE_TOLERANCE / 255;
  for (let p = 0; p < n; p++) {
    if (!near[p]) continue;
    const o = p * 4;
    const a = d[o + 3] / 255;
    if (a === 0) continue;
    const r = d[o] / 255, g = d[o + 1] / 255, b = d[o + 2] / 255;
    let ac = Math.max(1 - r, 1 - g, 1 - b);          // 흰색에서 얼마나 먼지
    ac = Math.min(1, Math.max(0, (ac - t0) / (1 - t0)));
    if (ac <= 0.001) { d[o + 3] = 0; continue; }
    const un = (v) => Math.min(1, Math.max(0, (v - (1 - ac)) / ac));   // 흰색 섞임을 빼낸 원래 색
    d[o] = un(r) * 255;
    d[o + 1] = un(g) * 255;
    d[o + 2] = un(b) * 255;
    d[o + 3] = a * ac * 255;
  }
  cx.putImageData(id, 0, 0);
  return c;
}

const small = document.createElement("canvas");
const sctx = small.getContext("2d");

function layoutPhoto() {
  const img = state.images[state.index];
  if (!img) return;
  const s = stage.getBoundingClientRect();
  const ratio = img.width / img.height;
  const maxW = s.width * 0.96;
  const maxH = s.height * 1;
  let w = maxW, h = w / ratio;
  if (h > maxH) { h = maxH; w = h * ratio; }
  photoWrap.style.width = `${w}px`;
  photoWrap.style.height = `${h}px`;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.setAttribute("aria-label", PHOTOS[state.index].alt || `사진 ${state.index + 1}`);
  if (typeof relayoutPlaced === "function") relayoutPlaced();
  positionSaveBtn(w, h, s);
  if (typeof drawTraces === "function") drawTraces();
  drawPhoto();
}

// 저장 버튼: 늘 사진 오른쪽 아래 옆에 붙어 있게
function positionSaveBtn(w, h, s) {
  const btn = $("saveBtn");
  if (!btn) return;
  const size = btn.offsetWidth || 20;
  const left = Math.min(s.width - size, (s.width + w) / 2 + 10);
  const top = (s.height + h) / 2 - size;
  btn.style.left = `${left}px`;
  btn.style.top = `${top}px`;
}

const base = document.createElement("canvas");
const bctx = base.getContext("2d");

// 1단계: 원본 또는 픽셀화
function drawPixelated(target, tctx) {
  const img = getSource();
  const cw = target.width, ch = target.height;
  const v = state.pixel;
  tctx.clearRect(0, 0, cw, ch);
  if (v < 0.01) {
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = "high";
    tctx.drawImage(img, 0, 0, cw, ch);
    return;
  }
  const cols = Math.max(
    MIN_COLUMNS,
    Math.round(cw * Math.pow(MIN_COLUMNS / cw, Math.pow(v, 0.8)))
  );
  const rows = Math.max(1, Math.round(cols * ch / cw));
  small.width = cols;
  small.height = rows;
  sctx.imageSmoothingEnabled = true;
  sctx.drawImage(img, 0, 0, cols, rows);
  tctx.imageSmoothingEnabled = false;
  tctx.drawImage(small, 0, 0, cols, rows, 0, 0, cw, ch);
}

// 2단계: 색상 하프톤
// RGB 각 채널을 따로 망점으로 만들고(어두운 만큼 점이 큼) 곱하기로 겹칩니다.
// R 채널 → 시안 점, G 채널 → 마젠타 점, B 채널 → 노랑 점, 흰 바탕.
const avg = document.createElement("canvas");
const actx = avg.getContext("2d", { willReadFrequently: true });
let warnedTaint = false;

function drawHalftone() {
  const img = state.images[state.index];
  const cw = canvas.width, ch = canvas.height;
  const v = state.halftone;

  // 반경: 화면 기준으로 환산 (원본 50px → 화면에서 몇 px인지)
  const toScreen = cw / PHOTO_NATURAL_WIDTH[state.index];
  const rMin = Math.max(2, Math.sqrt((cw * ch) / 30000));      // 너무 작은 점은 성능상 제한
  const rMax = Math.max(rMin * 1.5, HALFTONE_MAX_RADIUS * toScreen);
  const r = rMin + (rMax - rMin) * Math.pow(v, 1.3);
  // 점 간격: 50% 전까지는 점이 서로 겹칠 수 있는 촘촘한 간격에서 시작해,
  // 50%부터는 잉크 100%여도 점끼리 닿지 않는 간격 → 50% 이상에서는 점이 절대 겹치지 않음
  const t = Math.min(1, v / 0.5);
  const cell = r * (Math.SQRT2 + (2.3 - Math.SQRT2) * t);

  // 칸 크기만큼 평균낸 색을 읽기 위한 축소본
  const aw = Math.max(1, Math.round((cw / cell) * 2));
  const ah = Math.max(1, Math.round((ch / cell) * 2));
  avg.width = aw;
  avg.height = ah;
  actx.imageSmoothingEnabled = true;
  actx.imageSmoothingQuality = "high";
  actx.drawImage(base, 0, 0, aw, ah);

  let data;
  try {
    data = actx.getImageData(0, 0, aw, ah).data;
  } catch (err) {
    // index.html을 더블클릭(file://)으로 열면 브라우저 보안상 픽셀을 못 읽습니다.
    // 로컬 서버(안티그라비티 미리보기)나 배포된 주소에서는 정상 작동합니다.
    if (!warnedTaint) {
      console.warn("색상 하프톤은 로컬 서버나 배포된 사이트에서 열어야 보입니다.", err);
      warnedTaint = true;
    }
    ctx.drawImage(base, 0, 0);
    return;
  }

  const sample = (x, y, c) => {
    const sx = Math.min(aw - 1, Math.max(0, Math.floor((x / cw) * aw)));
    const sy = Math.min(ah - 1, Math.max(0, Math.floor((y / ch) * ah)));
    const o = (sy * aw + sx) * 4;
    const alpha = data[o + 3] / 255;
    // 투명한 곳은 점을 찍지 않고, 반투명한 가장자리는 점을 작게
    return { v: data[o + c] / 255, a: alpha };
  };

  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, cw, ch);
  if (HALFTONE_GAP === "white") {
    // 사진이 있던 모양대로만 흰 바탕을 깐다 (투명한 부분은 투명 유지)
    ctx.drawImage(base, 0, 0);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, cw, ch);
  }
  ctx.globalCompositeOperation = "multiply";

  const inks = ["#00ffff", "#ff00ff", "#ffff00"];
  const diag = Math.hypot(cw, ch);

  inks.forEach((ink, c) => {
    const a = ((HALFTONE_ANGLES[c] || 0) * Math.PI) / 180;
    const cos = Math.cos(a), sin = Math.sin(a);
    const n = Math.ceil(diag / cell) + 1;
    ctx.fillStyle = ink;
    ctx.beginPath();
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        // 회전된 격자의 칸 중심 → 화면 좌표
        const u = (i + 0.5) * cell, w = (j + 0.5) * cell;
        const x = u * cos - w * sin;
        const y = u * sin + w * cos;
        if (x < -cell || y < -cell || x > cw + cell || y > ch + cell) continue;
        const s = sample(x, y, c);
        const dark = (1 - s.v) * s.a;
        if (dark < 0.004) continue;
        const rr = r * Math.sqrt(dark);
        ctx.moveTo(x + rr, y);
        ctx.arc(x, y, rr, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  });

  ctx.globalCompositeOperation = "source-over";
}

/* ---------- AI 단어 투명화 (마스크) ---------- */

const maskCache = {};   // "사진번호|단어id" → { img, ok: true/false/null(불러오는 중), area: % }
const maskKey = (i, id) => `${i}|${id}`;
const photoStem = (i) => PHOTOS[i].src.split("/").pop().replace(/\.[^.]+$/, "");

function loadMask(i, id) {
  const key = maskKey(i, id);
  if (maskCache[key]) return;
  const entry = (maskCache[key] = { img: null, ok: null, area: null });
  const img = new Image();
  img.onload = () => {
    entry.img = img;
    entry.ok = true;
    entry.area = measureArea(img);
    onMaskReady(i);
  };
  img.onerror = () => { entry.ok = false; onMaskReady(i); };
  img.src = `${MASK_DIR}/${encodeURIComponent(photoStem(i))}_${id}.png`;
}

// 마스크 중 투명하게 될 면적(%)을 작은 축소본으로 대략 계산
function measureArea(img) {
  try {
    const s = 160 / Math.max(img.naturalWidth, img.naturalHeight);
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.naturalWidth * s));
    c.height = Math.max(1, Math.round(img.naturalHeight * s));
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let on = 0;
    for (let p = 3; p < d.length; p += 4) if (d[p] > 127) on++;
    return (on / (c.width * c.height)) * 100;
  } catch (err) {
    return null;   // file:// 에서는 계산 못 함 → 흐림 표시 안 함
  }
}

function loadMasksAround(i) {
  const n = PHOTOS.length;
  [i, (i + 1) % n, (i - 1 + n) % n].forEach((k) => state.words.forEach((w) => loadMask(k, w.id)));
}

function onMaskReady(i) {
  if (i !== state.index) return;
  updateChips();
  animateMasks();
}

function targetAmt(id) {
  const m = maskCache[maskKey(state.index, id)];
  return state.active.has(id) && m && m.ok ? 1 : 0;
}

// 켜고 끌 때 0.3초 동안 부드럽게
let maskAnimating = false;
function animateMasks() {
  if (maskAnimating) return;
  maskAnimating = true;
  let last = performance.now();
  const tick = (t) => {
    const step = Math.max(0, (t - last) / 300);
    last = t;
    let moving = false;
    state.words.forEach(({ id }) => {
      const cur = state.maskAmt[id] || 0;
      const tgt = targetAmt(id);
      if (cur === tgt) return;
      state.maskAmt[id] = cur < tgt ? Math.min(tgt, cur + step) : Math.max(tgt, cur - step);
      moving = true;
    });
    drawPhoto();
    if (moving) requestAnimationFrame(tick);
    else maskAnimating = false;
  };
  requestAnimationFrame(tick);
}

// 사진 + 켜진 단어 마스크로 지운 결과 (효과는 이 위에 걸림)
const masked = document.createElement("canvas");
const mctx = masked.getContext("2d");
let maskedKey = "";
function getSource() {
  const img = state.images[state.index];
  if (!img) return null;
  const on = state.words
    .map(({ id }) => ({ id, amt: state.maskAmt[id] || 0, m: maskCache[maskKey(state.index, id)] }))
    .filter((o) => o.amt > 0.001 && o.m && o.m.ok);
  if (!on.length) return img;
  const key = state.index + ":" + on.map((o) => o.id + o.amt.toFixed(3)).join(",");
  if (key === maskedKey && masked.width === img.width) return masked;
  masked.width = img.width;
  masked.height = img.height;
  mctx.globalCompositeOperation = "source-over";
  mctx.globalAlpha = 1;
  mctx.clearRect(0, 0, masked.width, masked.height);
  mctx.drawImage(img, 0, 0);
  mctx.globalCompositeOperation = "destination-out";
  on.forEach((o) => {
    mctx.globalAlpha = o.amt;
    mctx.drawImage(o.m.img, 0, 0, masked.width, masked.height);
  });
  mctx.globalAlpha = 1;
  mctx.globalCompositeOperation = "source-over";
  maskedKey = key;
  return masked;
}

/* ---------- 단어 칩 (왼쪽 상단 입력란) ---------- */

const chipEls = {};

async function loadWords() {
  try {
    const res = await fetch(WORDS_URL, { cache: "no-cache" });
    if (!res.ok) throw new Error(res.status);
    const list = await res.json();
    state.words = list.filter((w) => w && w.id && w.label);
  } catch (err) {
    state.words = FALLBACK_WORDS;
  }
  buildChips();
  loadMasksAround(state.index);
}

function buildChips() {
  const wrap = $("wordChips");
  wrap.innerHTML = "";
  state.words.forEach((w) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "word-chip";
    b.textContent = w.label;
    b.addEventListener("click", () => {
      if (state.active.has(w.id)) state.active.delete(w.id);
      else state.active.add(w.id);
      updateChips();
      animateMasks();
    });
    wrap.appendChild(b);
    chipEls[w.id] = b;
  });
  updateChips();
}

function updateChips() {
  state.words.forEach(({ id, label }) => {
    const b = chipEls[id];
    if (!b) return;
    const m = maskCache[maskKey(state.index, id)];
    const missing = m && m.ok === false;
    const tiny = m && m.ok && m.area !== null && m.area < WORD_MIN_AREA;
    b.setAttribute("aria-pressed", state.active.has(id) ? "true" : "false");
    b.classList.toggle("is-dim", Boolean(missing || tiny));
    b.title = missing
      ? "이 사진은 아직 AI 마스크가 없어요"
      : tiny ? `이 사진에서는 '${label}'을(를) 거의 찾지 못했어요` : "";
  });
}

let drawQueued = false;
function drawPhoto() {
  if (drawQueued) return;
  drawQueued = true;
  requestAnimationFrame(() => {
    drawQueued = false;
    const img = state.images[state.index];
    if (!img) return;
    if (state.halftone < 0.01) {
      drawPixelated(canvas, ctx);
    } else {
      base.width = canvas.width;
      base.height = canvas.height;
      drawPixelated(base, bctx);
      drawHalftone();
    }
  });
}

function showPhoto(i) {
  const n = PHOTOS.length;
  const next = ((i % n) + n) % n;
  if (next === state.index && canvas.width) return;
  photoWrap.classList.add("is-fading");
  setTimeout(() => {
    state.index = next;
    state.words.forEach(({ id }) => { state.maskAmt[id] = targetAmt(id); });
    loadMasksAround(next);
    loadSharedTraces(photoStem(next));
    updateChips();
    layoutPhoto();
    photoWrap.classList.remove("is-fading");
    updateDots();
  }, 180);
}

$("prevBtn").addEventListener("click", () => showPhoto(state.index - 1));
$("nextBtn").addEventListener("click", () => showPhoto(state.index + 1));

/* ---------- 키보드(콘솔) 만들기 ---------- */

const dotKeys = [];

function makeKey({ mark, dot, onPress, label, disabled } = {}) {
  const k = document.createElement("button");
  k.className = "key";
  k.type = "button";
  if (mark) k.dataset.mark = mark;
  if (dot) k.dataset.dot = "";
  k.setAttribute("aria-label", label || "키");
  if (disabled) { k.tabIndex = -1; k.setAttribute("aria-hidden", "true"); }
  k.addEventListener("click", () => onPress && onPress());
  return k;
}

function buildBoard() {
  const controls = board.querySelector(".controls");
  // (흰 키 줄은 뺐습니다 — 사진은 양옆 화살표와 키보드 ← → , 숫자 1~7로 넘김)
}

function updateDots() {
  dotKeys.forEach((k, i) => k.classList.toggle("is-active", i === state.index));
}

/* ---------- 검은 슬라이더 (첫 줄: 픽셀화, 둘째 줄: 점묘화) ---------- */

const sliders = {
  pixel: { el: $("sliderPixel"), slot: $("slotPixel"), knob: "knobA" },
  halftone: { el: $("sliderHalftone"), slot: $("slotHalftone"), knob: null },
};

function setValue(name, v) {
  const s = sliders[name];
  state[name] = Math.min(1, Math.max(0, v));
  const travel = s.slot.clientWidth - s.el.offsetWidth;
  s.el.style.transform = `translateX(${state[name] * travel}px)`;
  s.el.setAttribute("aria-valuenow", Math.round(state[name] * 100));
  if (s.knob) $(s.knob).style.transform = `rotate(${state[name] * 270 - 135}deg)`;   // 노브도 같이 돈다
  drawPhoto();
}
const setPixel = (v) => setValue("pixel", v);
const setHalftone = (v) => setValue("halftone", v);

Object.entries(sliders).forEach(([name, s]) => {
  let startX = 0, startV = 0, dragging = false;
  const travel = () => s.slot.clientWidth - s.el.offsetWidth;

  s.el.addEventListener("pointerdown", (e) => {
    dragging = true;
    startX = e.clientX;
    startV = state[name];
    s.el.classList.add("is-dragging");
    s.el.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  s.el.addEventListener("pointermove", (e) => {
    if (dragging) setValue(name, startV + (e.clientX - startX) / travel());
  });
  const end = () => { dragging = false; s.el.classList.remove("is-dragging"); };
  s.el.addEventListener("pointerup", end);
  s.el.addEventListener("pointercancel", end);

  // 홈(검은 선)을 클릭하면 그 위치로 이동
  s.slot.addEventListener("pointerdown", (e) => {
    if (e.target !== s.slot) return;
    const r = s.slot.getBoundingClientRect();
    setValue(name, (e.clientX - r.left - s.el.offsetWidth / 2) / travel());
  });

  s.el.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { setValue(name, state[name] + 0.05); e.preventDefault(); e.stopPropagation(); }
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") { setValue(name, state[name] - 0.05); e.preventDefault(); e.stopPropagation(); }
  });
});

/* ---------- 색지 ---------- */

const stackEls = [];
const placed = new Map();   // element -> { cfgIndex, x, y } (스테이지 대비 비율, 좌상단)
let zTop = 1;

/* ---------- 흔적: 대어 봤다가 옮기거나 뺀 색지의 자국 ---------- */

// 자국의 진하기 (0~1). 여러 번 겹칠수록 진해짐
const TRACE_FILL = 0.14;
// 자국 가장자리가 흐려지는 폭 (색지 짧은 변 대비 비율, 클수록 더 부드럽게 번짐)
const TRACE_SOFT = 0.12;
// '흔적 보기' 노브(둥근 노브 오른쪽): 0 = 자국 안 보임, 0.5 = 기본, 1 = 가장 진하게
let traceLevel = 0.5;
const traceGain = () => Math.pow(traceLevel / 0.5, 1.6);

// 자국은 사진마다 따로, 사진 크기 대비 좌표로 기억 (기기 화면 크기가 달라도 같은 자리)
const traces = [];          // 내가 남긴 자국 { photo, x, y, w, h, color }
const sharedTraces = {};    // 다른 사람들의 자국: 사진 이름 → 배열
const traceCanvas = document.createElement("canvas");
traceCanvas.className = "trace-layer";
traceCanvas.setAttribute("aria-hidden", "true");
paperLayer.appendChild(traceCanvas);
const tctx2 = traceCanvas.getContext("2d");

function photoRectInStage() {
  const s = stage.getBoundingClientRect();
  const p = photoWrap.getBoundingClientRect();
  return { s, left: p.left - s.left, top: p.top - s.top, width: p.width, height: p.height };
}

function addTrace(el, cfgIndex) {
  const pr = photoRectInStage();
  const r = el.getBoundingClientRect();
  if (!pr.width || !r.width) return;
  const t = {
    photo: photoStem(state.index),
    x: (r.left - pr.s.left - pr.left) / pr.width,
    y: (r.top - pr.s.top - pr.top) / pr.height,
    w: r.width / pr.width,
    h: r.height / pr.height,
    color: traceColor(PAPERS[cfgIndex]),
  };
  traces.push(t);
  drawTraces();
  sendSharedTrace(t);
}

function traceColor(cfg) {
  return cfg.color || "#3a4244";   // 질감 색지는 평균에 가까운 색으로
}

function hexToRgba(hex, a) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// 테두리 선 없이, 가장자리가 그라데이션으로 옅어지는 자국
// (가운데는 꽉 채우고, 네 변은 직선 그라데이션, 네 모서리는 원형 그라데이션 — 모든 브라우저에서 같게 그려짐)
function softRect(x, px, py, pw, ph, soft, color, alpha) {
  const s = Math.max(1, Math.min(soft, pw / 2, ph / 2));
  const on = hexToRgba(color, alpha), off = hexToRgba(color, 0);
  const lin = (x0, y0, x1, y1) => {
    const g = x.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, off); g.addColorStop(1, on);
    return g;
  };
  const rad = (cx, cy) => {
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, s);
    g.addColorStop(0, on); g.addColorStop(1, off);
    return g;
  };
  const ix = px + s, iy = py + s, iw = pw - 2 * s, ih = ph - 2 * s;
  x.fillStyle = on;                       x.fillRect(ix, iy, iw, ih);          // 가운데
  x.fillStyle = lin(0, py, 0, iy);        x.fillRect(ix, py, iw, s);           // 위
  x.fillStyle = lin(0, py + ph, 0, iy + ih); x.fillRect(ix, iy + ih, iw, s);   // 아래
  x.fillStyle = lin(px, 0, ix, 0);        x.fillRect(px, iy, s, ih);           // 왼쪽
  x.fillStyle = lin(px + pw, 0, ix + iw, 0); x.fillRect(ix + iw, iy, s, ih);   // 오른쪽
  x.fillStyle = rad(ix, iy);              x.fillRect(px, py, s, s);            // 모서리 4곳
  x.fillStyle = rad(ix + iw, iy);         x.fillRect(ix + iw, py, s, s);
  x.fillStyle = rad(ix, iy + ih);         x.fillRect(px, iy + ih, s, s);
  x.fillStyle = rad(ix + iw, iy + ih);    x.fillRect(ix + iw, iy + ih, s, s);
}

// scale: CSS 픽셀 → 그릴 캔버스 픽셀 비율
function paintTraces(x, scale) {
  const alpha = Math.min(1, TRACE_FILL * traceGain());
  if (alpha <= 0.001) return;
  const pr = photoRectInStage();
  const stem = photoStem(state.index);
  const mine = traces.filter((t) => t.photo === stem);
  const others = sharedTraces[stem] || [];
  // 다른 사람들의 자국은 조금 더 옅게, 많이 쌓일수록 하나하나는 더 옅게
  const otherAlpha = alpha * 0.7 / Math.max(1, Math.sqrt(others.length / 25));
  const paint = (t, a) => {
    const px = (pr.left + t.x * pr.width) * scale;
    const py = (pr.top + t.y * pr.height) * scale;
    const pw = t.w * pr.width * scale, ph = t.h * pr.height * scale;
    if (!(pw > 1 && ph > 1)) return;
    const soft = Math.max(2, Math.min(pw, ph) * TRACE_SOFT);
    softRect(x, px, py, pw, ph, soft, t.color, a);
  };
  others.forEach((t) => paint(t, otherAlpha));
  mine.forEach((t) => paint(t, alpha));
}

function drawTraces() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = stage.clientWidth, H = stage.clientHeight;
  traceCanvas.width = Math.round(W * dpr);
  traceCanvas.height = Math.round(H * dpr);
  tctx2.clearRect(0, 0, traceCanvas.width, traceCanvas.height);
  paintTraces(tctx2, dpr);
}

/* ---------- 타인의 흔적 (공용 데이터베이스) ---------- */

const sharedOn = () => Boolean(SHARED.url && SHARED.key);
const myTraceIds = new Set();
const sharedHeaders = () => ({
  apikey: SHARED.key,
  Authorization: `Bearer ${SHARED.key}`,
  "Content-Type": "application/json",
});

async function sendSharedTrace(t) {
  if (!sharedOn()) return;
  try {
    const res = await fetch(`${SHARED.url}/rest/v1/${SHARED.table}`, {
      method: "POST",
      headers: { ...sharedHeaders(), Prefer: "return=representation" },
      body: JSON.stringify({
        photo: t.photo,
        x: +t.x.toFixed(4), y: +t.y.toFixed(4), w: +t.w.toFixed(4), h: +t.h.toFixed(4),
        color: t.color,
      }),
    });
    if (res.ok) (await res.json()).forEach((row) => myTraceIds.add(row.id));
  } catch (err) { /* 연결이 안 되면 내 화면에만 남김 */ }
}

async function loadSharedTraces(stem = photoStem(state.index)) {
  if (!sharedOn()) return;
  try {
    const q = `photo=eq.${encodeURIComponent(stem)}&select=id,x,y,w,h,color&order=id.desc&limit=${SHARED.limit}`;
    const res = await fetch(`${SHARED.url}/rest/v1/${SHARED.table}?${q}`, { headers: sharedHeaders() });
    if (!res.ok) return;
    const rows = await res.json();
    sharedTraces[stem] = rows.filter((r) => !myTraceIds.has(r.id) && /^#[0-9a-f]{6}$/i.test(r.color)).reverse();
    if (stem === photoStem(state.index)) drawTraces();
  } catch (err) { /* 다음 차례에 다시 시도 */ }
}

if (sharedOn()) setInterval(() => { if (!document.hidden) loadSharedTraces(); }, SHARED.every * 1000);

/* ---------- 장소의 시간: 스톡홀름의 해 ---------- */

// 해의 높이(도). 천문 계산 근사식 — 오차 0.1도 안팎
function sunAltitude(date, lat, lon) {
  const rad = Math.PI / 180;
  const n = date.getTime() / 86400000 + 2440587.5 - 2451545.0;
  const L = (280.46 + 0.9856474 * n) % 360;
  const g = ((357.528 + 0.9856003 * n) % 360) * rad;
  const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const eps = (23.439 - 0.0000004 * n) * rad;
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam));
  const dec = Math.asin(Math.sin(eps) * Math.sin(lam));
  const gmst = (18.697374558 + 24.06570982441908 * n) % 24;
  const ha = (gmst * 15 + lon) * rad - ra;
  return Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(ha)) / rad;
}

// 다음 해돋이/해넘이 시각 찾기 (2분 간격으로 36시간 안에서)
function nextSunEvent(from, rising) {
  let prev = sunAltitude(from, PLACE.lat, PLACE.lon);
  for (let m = 2; m <= 36 * 60; m += 2) {
    const t = new Date(from.getTime() + m * 60000);
    const alt = sunAltitude(t, PLACE.lat, PLACE.lon);
    if (rising ? prev < -0.833 && alt >= -0.833 : prev >= -0.833 && alt < -0.833) return t;
    prev = alt;
  }
  return null;
}

const fmtTime = (d, tz) => d.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz });

// ?stockholm=12:00 → 오늘 그곳 시각 12:00으로 고정 (발표·전시용)
function placeNow() {
  const fixed = new URLSearchParams(location.search).get("stockholm");
  const now = new Date();
  const m = fixed && fixed.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return { date: now, fixed: false };
  // 그곳의 '지금 시각'과 원하는 시각의 차이만큼 옮김
  const [hh, mm] = fmtTime(now, PLACE.timeZone).split(":").map(Number);
  const diff = ((+m[1] * 60 + +m[2]) - (hh * 60 + mm)) * 60000;
  return { date: new Date(now.getTime() + diff), fixed: true };
}

// 모드: true = 스톡홀름의 해를 따름(어두워짐), false = 원래 색 그대로
let followSun = true;
try { followSun = localStorage.getItem("followSun") !== "0"; } catch (err) {}

function setFollowSun(on) {
  followSun = on;
  try { localStorage.setItem("followSun", on ? "1" : "0"); } catch (err) {}
  const btn = $("sunMode");
  if (btn) {
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.title = on ? "지금: 스톡홀름의 해를 따름 (누르면 원래 색)" : "지금: 원래 색 (누르면 스톡홀름의 해를 따름)";
  }
  updateSun();
}

let sunTimer = null;
function updateSun() {
  const { date, fixed } = placeNow();
  const alt = sunAltitude(date, PLACE.lat, PLACE.lon);
  const t = Math.min(1, Math.max(0, (alt - SUN_DARK_BELOW) / (SUN_BRIGHT_ABOVE - SUN_DARK_BELOW)));
  const light = followSun ? SUN_DARKEST + (1 - SUN_DARKEST) * t * t * (3 - 2 * t) : 1;   // 부드럽게 (smoothstep)
  document.documentElement.style.setProperty("--light", light.toFixed(3));
  state.light = light;

  // 윗줄: 스톡홀름 시각, 아랫줄: 서울 시각 (숫자만)
  const el = $("sunStatus");
  if (el) {
    el.innerHTML = "";
    [PLACE.timeZone, "Asia/Seoul"].forEach((tz) => {
      const line = document.createElement("span");
      line.textContent = fmtTime(date, tz);
      el.appendChild(line);
    });
    el.setAttribute("aria-label", `${PLACE.name} ${fmtTime(date, PLACE.timeZone)}, 서울 ${fmtTime(date, "Asia/Seoul")}`);
    el.classList.toggle("is-day", alt >= -0.833);
  }
  drawTraces();
}

function paintPaper(el, cfg) {
  if (cfg.texture) el.style.backgroundImage = `url("${cfg.texture}")`;
  if (cfg.color) el.style.backgroundColor = cfg.color;
}

function buildStack() {
  PAPERS.forEach((cfg, i) => {
    const el = document.createElement("div");
    el.className = "paper";
    el.dataset.i = i;
    el.setAttribute("aria-hidden", "true");
    paintPaper(el, cfg);
    const r = ((i * 37) % 7 - 3) * 0.35;           // 아주 약간씩 비뚤게
    el.style.setProperty("--r", `${r}deg`);
    el.style.transform = `rotate(${r}deg)`;
    el.addEventListener("pointerdown", (e) => startDrag(e, { fromStack: i }));
    stack.appendChild(el);
    stackEls.push(el);
  });
  layoutStack();
}

function layoutStack() {
  const H = stack.clientHeight;
  const n = PAPERS.length;
  const step = H / (n + 2.5);
  stackEls.forEach((el, i) => {
    el.style.top = `${i * step}px`;
    el.style.height = `${H - i * step}px`;
    el.style.zIndex = i;
    el.style.left = `${((i * 53) % 5 - 2) * 2}px`;
    el.style.right = `${((i * 31) % 5 - 2) * -2}px`;
  });
}

// 색지 크기 = 지금 보이는 사진 크기 × 비율 (사진이 바뀌면 색지도 따라 맞춰짐)
function sizeFor(cfgIndex) {
  const cfg = PAPERS[cfgIndex];
  const pw = photoWrap.offsetWidth || stage.clientWidth * 0.5;
  const ph = photoWrap.offsetHeight || stage.clientHeight * 0.5;
  return { w: cfg.w * pw, h: cfg.h * ph };
}

function inStage(x, y) {
  const r = stage.getBoundingClientRect();
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
}

function startDrag(e, { fromStack = null, el = null } = {}) {
  if (e.button !== undefined && e.button !== 0) return;
  e.preventDefault();

  let cfgIndex, offX, offY;

  if (fromStack !== null) {
    cfgIndex = fromStack;
    stackEls[cfgIndex].classList.add("is-taken");
    el = document.createElement("div");
    el.className = "paper";
    paintPaper(el, PAPERS[cfgIndex]);
    const { w, h } = sizeFor(cfgIndex);
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    offX = w / 2; offY = h / 2;
    el.addEventListener("pointerdown", (ev) => startDrag(ev, { el }));
    el.addEventListener("dblclick", () => {
      if (placed.has(el)) addTrace(el, placed.get(el).cfgIndex);
      returnPaper(el);
    });
  } else {
    cfgIndex = placed.get(el).cfgIndex;
    addTrace(el, cfgIndex);
    const r = el.getBoundingClientRect();
    offX = e.clientX - r.left; offY = e.clientY - r.top;
  }

  el.classList.add("is-dragging");
  el.style.zIndex = ++zTop;

  const move = (x, y) => {
    if (inStage(x, y)) {
      // 스테이지 안: 사진 '뒤' 레이어에 둔다
      if (el.parentNode !== paperLayer) paperLayer.appendChild(el);
      const s = stage.getBoundingClientRect();
      el.style.position = "absolute";
      el.style.left = `${x - offX - s.left}px`;
      el.style.top = `${y - offY - s.top}px`;
    } else {
      // 스테이지 밖: 화면 맨 위 레이어에서 따라다님
      if (el.parentNode !== dragLayer) dragLayer.appendChild(el);
      el.style.position = "fixed";
      el.style.left = `${x - offX}px`;
      el.style.top = `${y - offY}px`;
    }
  };
  move(e.clientX, e.clientY);

  const onMove = (ev) => move(ev.clientX, ev.clientY);
  const onUp = (ev) => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    el.classList.remove("is-dragging");

    if (ev.type !== "pointercancel" && inStage(ev.clientX, ev.clientY)) {
      const s = stage.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      // 색지 중심 위치를 스테이지 대비 비율로 기억
      placed.set(el, {
        cfgIndex,
        x: (r.left + r.width / 2 - s.left) / s.width,
        y: (r.top + r.height / 2 - s.top) / s.height,
      });
    } else {
      returnPaper(el, cfgIndex);
    }
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
}

function returnPaper(el, cfgIndex) {
  const i = cfgIndex ?? placed.get(el)?.cfgIndex;
  placed.delete(el);
  el.remove();
  if (i !== undefined) stackEls[i].classList.remove("is-taken");
}

function relayoutPlaced() {
  const sw = stage.clientWidth, sh = stage.clientHeight;
  placed.forEach((p, el) => {
    const { w, h } = sizeFor(p.cfgIndex);
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.left = `${p.x * sw - w / 2}px`;
    el.style.top = `${p.y * sh - h / 2}px`;
  });
}

/* ---------- '흔적 보기' 노브: 돌리면 자국이 진해지거나 옅어짐 ---------- */

const traceKnob = $("knobB");
function setTraceLevel(v) {
  traceLevel = Math.min(1, Math.max(0, v));
  traceKnob.style.transform = `rotate(${traceLevel * 270 - 135}deg)`;
  traceKnob.setAttribute("aria-valuenow", Math.round(traceLevel * 100));
  drawTraces();
}
(() => {
  let startX = 0, startY = 0, startV = 0, turning = false;
  traceKnob.addEventListener("pointerdown", (e) => {
    turning = true;
    startX = e.clientX; startY = e.clientY; startV = traceLevel;
    traceKnob.setPointerCapture(e.pointerId);
    traceKnob.classList.add("is-turning");
    e.preventDefault();
  });
  traceKnob.addEventListener("pointermove", (e) => {
    // 위·오른쪽으로 끌면 진하게, 아래·왼쪽으로 끌면 옅게
    if (turning) setTraceLevel(startV + ((e.clientX - startX) - (e.clientY - startY)) / 160);
  });
  const end = () => { turning = false; traceKnob.classList.remove("is-turning"); };
  traceKnob.addEventListener("pointerup", end);
  traceKnob.addEventListener("pointercancel", end);
  traceKnob.addEventListener("wheel", (e) => { setTraceLevel(traceLevel - Math.sign(e.deltaY) * 0.05); e.preventDefault(); }, { passive: false });
  traceKnob.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { setTraceLevel(traceLevel + 0.05); e.preventDefault(); e.stopPropagation(); }
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") { setTraceLevel(traceLevel - 0.05); e.preventDefault(); e.stopPropagation(); }
  });
})();

/* ---------- 지금 화면 저장 → 왼쪽에 쌓기 ---------- */

const saveBtn = $("saveBtn");
const snapStack = $("snapStack");
const snapModal = $("snapModal");
const textureImgs = {};
PAPERS.forEach((p) => {
  if (p.texture && !textureImgs[p.texture]) {
    const im = new Image();
    im.src = p.texture;
    textureImgs[p.texture] = im;
  }
});

// 브라우저 안 저장소(IndexedDB) — 같은 브라우저로 다시 와도 남아 있고, 다른 방문자에게는 안 보임
const snapDB = {
  db: null,
  async open() {
    if (this.db || !("indexedDB" in window)) return this.db;
    this.db = await new Promise((resolve) => {
      const req = indexedDB.open("signal-paper", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("snaps", { keyPath: "id", autoIncrement: true });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
    return this.db;
  },
  async run(mode, fn) {
    const db = await this.open();
    if (!db) return null;
    return new Promise((resolve) => {
      const tx = db.transaction("snaps", mode);
      const req = fn(tx.objectStore("snaps"));
      tx.oncomplete = () => resolve(req ? req.result : null);
      tx.onerror = () => resolve(null);
    });
  },
  all() { return this.run("readonly", (s) => s.getAll()); },
  add(rec) { return this.run("readwrite", (s) => s.add(rec)); },
  remove(id) { return this.run("readwrite", (s) => s.delete(id)); },
};

function pad(n) { return String(n).padStart(2, "0"); }
function snapName(d = new Date()) {
  return `snapshot-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.png`;
}

// 보이는 그대로 합성: 바탕 → 놓인 색지(쌓인 순서대로) → 효과가 걸린 사진
function composeSnapshot() {
  const s = stage.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const c = document.createElement("canvas");
  c.width = Math.round(s.width * dpr);
  c.height = Math.round(s.height * dpr);
  const x = c.getContext("2d");
  x.fillStyle = "#f4f4f2";
  x.fillRect(0, 0, c.width, c.height);

  // 지금 스톡홀름의 해에 따라 색지·자국도 어둡게 (화면과 같게, 밝기만)
  const light = state.light ?? 1;
  const sunFilter = light < 0.999 ? `brightness(${light})` : "none";
  if ("filter" in x) x.filter = sunFilter;
  paintTraces(x, dpr);

  const papers = [...placed.entries()].sort(
    (a, b) => (Number(a[0].style.zIndex) || 0) - (Number(b[0].style.zIndex) || 0)
  );
  papers.forEach(([el, p]) => {
    const r = el.getBoundingClientRect();
    const px = (r.left - s.left) * dpr, py = (r.top - s.top) * dpr;
    const pw = r.width * dpr, ph = r.height * dpr;
    const cfg = PAPERS[p.cfgIndex];
    if (cfg.color) {
      x.fillStyle = cfg.color;
      x.fillRect(px, py, pw, ph);
    }
    const tex = cfg.texture && textureImgs[cfg.texture];
    if (tex && tex.naturalWidth) {
      // background-size: cover 와 같은 방식
      const sc = Math.max(pw / tex.naturalWidth, ph / tex.naturalHeight);
      const tw = tex.naturalWidth * sc, th = tex.naturalHeight * sc;
      x.save();
      x.beginPath();
      x.rect(px, py, pw, ph);
      x.clip();
      x.drawImage(tex, px + (pw - tw) / 2, py + (ph - th) / 2, tw, th);
      x.restore();
    }
  });

  if ("filter" in x) x.filter = "none";
  const pr = photoWrap.getBoundingClientRect();
  x.drawImage(canvas, (pr.left - s.left) * dpr, (pr.top - s.top) * dpr, pr.width * dpr, pr.height * dpr);
  return c;
}

async function takeSnapshot() {
  if (!state.images[state.index]) return;
  saveBtn.classList.add("is-pressed");
  setTimeout(() => saveBtn.classList.remove("is-pressed"), 140);
  const flash = $("flashOverlay");
  if (flash && flash.animate) flash.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 150, easing: "ease-out" });

  let blob;
  try {
    blob = await new Promise((res) => composeSnapshot().toBlob(res, "image/png"));
  } catch (err) {
    console.warn("화면을 저장하지 못했어요. 로컬 서버나 배포된 주소에서 열어 주세요.", err);
    return;
  }
  if (!blob) return;
  const rec = { name: snapName(), blob, time: Date.now() };
  const id = await snapDB.add(rec);
  rec.id = id ?? `mem-${rec.time}`;
  rec.url = URL.createObjectURL(blob);
  state.snaps.unshift(rec);

  // 최대 개수를 넘으면 가장 오래된 것부터 빼기
  while (state.snaps.length > SNAP_LIMIT) {
    const old = state.snaps.pop();
    URL.revokeObjectURL(old.url);
    if (typeof old.id === "number") snapDB.remove(old.id);
  }
  renderSnaps();
}

const isMobile = () => window.matchMedia("(max-width: 820px)").matches;

function renderSnaps() {
  snapStack.innerHTML = "";
  const n = state.snaps.length;
  state.snaps.forEach((rec, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "snap-thumb";
    b.setAttribute("aria-label", `저장한 화면 ${n - i}번 보기`);
    const r = ((((rec.time / 1000) | 0) * 37) % 9 - 4) * 0.22;   // ±1도 안쪽으로 살짝 기울게
    b.style.setProperty("--r", `${r}deg`);
    b.style.transform = `rotate(${r}deg)`;
    b.style.zIndex = n - i;                // 새것이 맨 위
    if (isMobile()) {
      b.style.left = `${i * 14}px`;
      b.style.top = "";
    } else {
      b.style.left = `${((i * 53) % 5 - 2) * 2}px`;
      b.style.top = `${i * 16}px`;         // 아래 것들은 가장자리만 보이게
    }
    const im = document.createElement("img");
    im.src = rec.url;
    im.alt = "";
    b.appendChild(im);
    b.addEventListener("click", () => openSnap(rec, b));
    snapStack.appendChild(b);
  });
}

let openRec = null, returnFocus = null;
function openSnap(rec, from) {
  openRec = rec;
  returnFocus = from || null;
  $("snapModalImg").src = rec.url;
  $("snapModalName").textContent = rec.name;
  snapModal.hidden = false;
  $("snapCloseBtn").focus();
}
function closeSnap() {
  snapModal.hidden = true;
  openRec = null;
  if (returnFocus && document.body.contains(returnFocus)) returnFocus.focus();
}

$("snapDownloadBtn").addEventListener("click", () => {
  if (!openRec) return;
  const a = document.createElement("a");
  a.href = openRec.url;
  a.download = openRec.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
});
$("snapDeleteBtn").addEventListener("click", async () => {
  if (!openRec) return;
  const rec = openRec;
  state.snaps = state.snaps.filter((s) => s !== rec);
  if (typeof rec.id === "number") await snapDB.remove(rec.id);
  URL.revokeObjectURL(rec.url);
  returnFocus = null;
  closeSnap();
  renderSnaps();
});
$("snapCloseBtn").addEventListener("click", closeSnap);
snapModal.addEventListener("click", (e) => { if (e.target === snapModal) closeSnap(); });
saveBtn.addEventListener("click", takeSnapshot);

async function loadSnaps() {
  const list = (await snapDB.all()) || [];
  list.sort((a, b) => b.time - a.time);
  state.snaps = list.slice(0, SNAP_LIMIT).map((r) => ({ ...r, url: URL.createObjectURL(r.blob) }));
  renderSnaps();
}

/* ---------- 키보드 단축키 ---------- */

window.addEventListener("keydown", (e) => {
  if (!snapModal.hidden) {
    if (e.key === "Escape") closeSnap();
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "s" || e.key === "S") { takeSnapshot(); return; }
  if (e.target.getAttribute && e.target.getAttribute("role") === "slider") return;
  if (e.key === "ArrowLeft") showPhoto(state.index - 1);
  else if (e.key === "ArrowRight") showPhoto(state.index + 1);
  else if (e.key === "ArrowUp") { setPixel(state.pixel + 0.05); e.preventDefault(); }
  else if (e.key === "ArrowDown") { setPixel(state.pixel - 0.05); e.preventDefault(); }
  else if (e.key === "]") setHalftone(state.halftone + 0.05);
  else if (e.key === "[") setHalftone(state.halftone - 0.05);
  else if (/^[1-7]$/.test(e.key) && Number(e.key) <= PHOTOS.length) showPhoto(Number(e.key) - 1);
});

/* ---------- 시작 ---------- */

buildBoard();
buildStack();
loadWords();
loadSnaps();
updateDots();
layoutPhoto();
setPixel(0);
setHalftone(0);
setTraceLevel(traceLevel);
$("sunMode").addEventListener("click", () => setFollowSun(!followSun));
setFollowSun(followSun);
setInterval(updateSun, 30000);
loadSharedTraces();

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    layoutPhoto();
    layoutStack();
    relayoutPlaced();
    drawTraces();
    renderSnaps();
    setPixel(state.pixel);
    setHalftone(state.halftone);
  }, 60);
});
