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

// 랜덤 잘라내기 (네모·세모)
const CUT_ENABLED = true;               // 기능 켜기/끄기
const CUT_SHAPES = ["rect", "triangle"]; // 쓸 모양
const CUT_MIN = 0.25;                   // 최소 크기(사진 대비)
const CUT_MAX = 0.55;                   // 최대 크기(사진 대비)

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
  cut: null,         // 랜덤 잘라내기 모양 (사진 대비 0~1 비율 좌표)
};

function makeRandomCut() {
  if (!CUT_ENABLED || !CUT_SHAPES.length) return null;
  const shape = CUT_SHAPES[Math.floor(Math.random() * CUT_SHAPES.length)];
  const rand = (min, max) => min + Math.random() * (max - min);
  const w = rand(CUT_MIN, CUT_MAX);
  const h = rand(CUT_MIN, CUT_MAX);
  const x = rand(-0.08, 1.08 - w);
  const y = rand(-0.08, 1.08 - h);

  if (shape === "triangle") {
    const triArea = (a, b, c) =>
      Math.abs((a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])) / 2);
    let points = null;
    for (let tries = 0; tries < 30; tries++) {
      const cand = [
        [x + Math.random() * w, y + Math.random() * h],
        [x + Math.random() * w, y + Math.random() * h],
        [x + Math.random() * w, y + Math.random() * h],
      ];
      if (triArea(cand[0], cand[1], cand[2]) >= 0.22 * w * h) {
        points = cand;
        break;
      }
    }
    if (!points) {
      points = [
        [x + rand(0, 0.25) * w, y + rand(0.75, 1) * h],
        [x + rand(0.35, 0.65) * w, y + rand(0, 0.25) * h],
        [x + rand(0.75, 1) * w, y + rand(0.65, 1) * h],
      ];
    }
    return { shape: "triangle", points };
  }

  return { shape: "rect", x, y, w, h };
}

state.cut = makeRandomCut();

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
  drawPhoto();
}

const base = document.createElement("canvas");
const bctx = base.getContext("2d");

// 1단계: 원본 또는 픽셀화
function drawPixelated(target, tctx) {
  const img = state.images[state.index];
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

function applyCut() {
  if (!CUT_ENABLED || !state.cut) return;
  const cw = canvas.width, ch = canvas.height;
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "#000";
  ctx.beginPath();
  if (state.cut.shape === "rect") {
    const { x, y, w, h } = state.cut;
    ctx.rect(x * cw, y * ch, w * cw, h * ch);
  } else if (state.cut.shape === "triangle") {
    const [p0, p1, p2] = state.cut.points;
    ctx.moveTo(p0[0] * cw, p0[1] * ch);
    ctx.lineTo(p1[0] * cw, p1[1] * ch);
    ctx.lineTo(p2[0] * cw, p2[1] * ch);
    ctx.closePath();
  }
  ctx.fill();
  ctx.restore();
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
    applyCut();
  });
}

function rerollCut() {
  if (!CUT_ENABLED) return;
  state.cut = makeRandomCut();
  drawPhoto();
}

function showPhoto(i) {
  const n = PHOTOS.length;
  const next = ((i % n) + n) % n;
  if (next === state.index && canvas.width) return;
  photoWrap.classList.add("is-fading");
  setTimeout(() => {
    state.index = next;
    state.cut = makeRandomCut();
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
  halftone: { el: $("sliderHalftone"), slot: $("slotHalftone"), knob: "knobB" },
};

function setValue(name, v) {
  const s = sliders[name];
  state[name] = Math.min(1, Math.max(0, v));
  const travel = s.slot.clientWidth - s.el.offsetWidth;
  s.el.style.transform = `translateX(${state[name] * travel}px)`;
  s.el.setAttribute("aria-valuenow", Math.round(state[name] * 100));
  $(s.knob).style.transform = `rotate(${state[name] * 270 - 135}deg)`;   // 노브도 같이 돈다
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

["knobA", "knobB"].forEach((id) => {
  const knob = $(id);
  if (!knob) return;
  knob.setAttribute("role", "button");
  knob.setAttribute("tabindex", "0");
  knob.setAttribute("aria-label", "다른 모양으로 다시 자르기");
  knob.addEventListener("click", rerollCut);
  knob.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      rerollCut();
    }
  });
});

/* ---------- 색지 ---------- */

const stackEls = [];
const placed = new Map();   // element -> { cfgIndex, x, y } (스테이지 대비 비율, 좌상단)
let zTop = 1;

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
    el.addEventListener("dblclick", () => returnPaper(el));
  } else {
    cfgIndex = placed.get(el).cfgIndex;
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

/* ---------- 키보드 단축키 ---------- */

window.addEventListener("keydown", (e) => {
  if (e.target.getAttribute && e.target.getAttribute("role") === "slider") return;
  if (e.key === "ArrowLeft") showPhoto(state.index - 1);
  else if (e.key === "ArrowRight") showPhoto(state.index + 1);
  else if (e.key === "ArrowUp") { setPixel(state.pixel + 0.05); e.preventDefault(); }
  else if (e.key === "ArrowDown") { setPixel(state.pixel - 0.05); e.preventDefault(); }
  else if (e.key === "]") setHalftone(state.halftone + 0.05);
  else if (e.key === "[") setHalftone(state.halftone - 0.05);
  else if (!e.metaKey && !e.ctrlKey && !e.altKey && (e.key === "r" || e.key === "R" || e.code === "KeyR")) rerollCut();
  else if (/^[1-7]$/.test(e.key) && Number(e.key) <= PHOTOS.length) showPhoto(Number(e.key) - 1);
});

/* ---------- 시작 ---------- */

buildBoard();
buildStack();
updateDots();
layoutPhoto();
setPixel(0);
setHalftone(0);

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    layoutPhoto();
    layoutStack();
    relayoutPlaced();
    setPixel(state.pixel);
    setHalftone(state.halftone);
  }, 60);
});
