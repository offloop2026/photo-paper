# 사진 + 색지 + 픽셀 레버 웹사이트

안티그라비티에서 이 폴더(`site`)를 통째로 열면 됩니다. 빌드 과정 없이 `index.html`만 열어도 동작해요.

## 파일
- `index.html` — 구조
- `style.css` — 디자인 (키보드 콘솔·색지·레이아웃)
- `script.js` — 동작. **맨 위 "설정" 부분만 고치면 됩니다.**
- `images/` — 사진과 색지 텍스처

## 사진 바꾸기
투명한 부분이 있는 사진은 **PNG**(또는 WebP)로 넣어 주세요. JPG는 투명도를 저장하지 못합니다. 투명한 부분은 픽셀화·색상 하프톤을 적용해도 투명하게 유지되어 뒤의 색지가 비칩니다.

1. `images/` 폴더에 사진을 넣습니다 (예: `photo-5.jpg`). 가로·세로 모두 가능.
   너무 크면 느려지니 긴 변 2000px 안팎을 권장합니다.
2. `script.js`의 `PHOTOS` 목록에 한 줄씩 추가/수정합니다.
   `alt`는 시각장애인용 화면 읽기 프로그램이 읽어 주는 설명입니다.

## 색지 바꾸기 (8~10장)
`script.js`의 `PAPERS` 목록에서
- 단색: `{ color: "#567886", w: 0.28, h: 0.26 }`
- 스캔한 종이 이미지: `{ texture: "images/내종이.jpg", w: 0.3, h: 0.3 }`
`w`, `h`는 사진 영역 너비 대비 크기 비율입니다.

## 조작
- 사진 넘기기: 양 옆 화살표 클릭 / 키보드 ← →, 숫자 1~7
- 검은 슬라이더 첫 줄 = 픽셀화: 오른쪽으로 밀수록 큰 픽셀로 깨짐 (키보드 ↑ ↓)
- 검은 슬라이더 둘째 줄 = 색상 하프톤 (포토샵 필터 > 픽셀화 > 색상 하프톤과 같은 방식): 오른쪽으로 밀수록 망점이 커짐, 끝까지 밀면 최대 반경 20px (키보드 [ ])
  - 두 슬라이더는 같이 쓸 수 있음 (픽셀화된 이미지를 망점으로 바꿈)
  - ⚠ index.html을 더블클릭(file://)으로 열면 브라우저 보안 때문에 하프톤이 보이지 않습니다. 안티그라비티의 미리보기(로컬 서버)나 배포된 주소에서는 정상 작동합니다.
  - 검은 선(홈)을 클릭하면 그 위치로 바로 이동
- 색지: 오른쪽 더미에서 끌어다 사진 근처에 놓기 → 항상 사진 뒤에 깔림
  - 놓은 색지는 다시 끌어 옮길 수 있고, 더블클릭하거나 영역 밖에 놓으면 더미로 돌아감

`script.js` 설정에서 `MIN_COLUMNS`(픽셀화 최대 거칠기), `HALFTONE_MAX_RADIUS`(하프톤 최대 반경, 원본 사진 픽셀 기준), `HALFTONE_ANGLES`(채널 1~3 스크린 각도), `HALFTONE_GAP`(점 사이를 흰색으로 둘지 투명하게 할지)를 바꿀 수 있습니다.

## AI 단어 투명화 (왼쪽 상단 입력란)
- 처음 열면 **하늘**이 켜져 있어서, 사진마다 AI가 하늘로 인식한 부분이 자동으로 투명해지고 그 자리로 색지가 비칩니다.
- 칩을 누르면 켜고 끌 수 있고, 여러 단어를 같이 켤 수 있습니다. 흐린 칩 = 그 사진에서 거의 못 찾았거나 아직 마스크가 없음.
- 마스크는 AI가 미리 만들어 둡니다. **사진을 추가하거나 바꾸면** 터미널에서 한 번 실행하세요:
  ```
  cd ~/Downloads/site
  .venv/bin/python tools/make_masks.py
  ```
  - `images/originals/`의 모든 사진을 보고, 마스크가 없는 사진만 처리합니다 (중간에 멈춰도 다음에 이어서).
  - 사이트용 사본(긴 변 2400px)이 `images/`에 없으면 같이 만들어 줍니다.
  - 다시 전부 만들려면 `--force`, 특정 사진만은 `--only photo-10`.
- 단어 추가: `words.json`에 `{ "id": "tree", "label": "나무", "prompt": "tree", "threshold": 0.4 }`처럼 넣고 위 명령을 `--force`로 실행.
- 처음 열 때 켜져 있을 단어는 `script.js`의 `DEFAULT_WORDS`에서 바꿉니다.

## 지금 화면 저장 (사진 오른쪽 동그란 버튼)
- 버튼(또는 키보드 S)을 누르면 색지·효과·투명화가 적용된 지금 화면이 PNG로 저장되어 왼쪽에 쌓입니다.
- 썸네일을 누르면 크게 보기 → 다운로드 / 지우기. 최대 20장(`SNAP_LIMIT`).
- 저장본은 방문자 각자의 브라우저에만 남습니다 (다른 사람에게는 안 보임).

## 장소의 시간 (스톡홀름의 해)
- 사이트는 지금 **스톡홀름에 해가 떠 있는지**를 계산해서, 해가 없는 동안에는 색지와 자국이 그림자 지듯 검게 어두워지고(색 자체는 그대로, 밝기만), 해가 떠 있는 몇 시간 동안 원래 밝기로 돌아옵니다.
- 왼쪽 위 단어 칸 아래에 그곳의 시각과 다음 해돋이·해넘이 시각(여기 시각 포함)이 표시됩니다.
- 12월 스톡홀름의 낮은 약 6시간이라, 서울 기준 대략 **오후 4시 반 ~ 밤 11시**에만 색이 보입니다.
- **두 가지 모드:** 시각 옆 작은 스위치를 켜면 스톡홀름의 해를 따라 어두워지고, 끄면 언제나 원래 색 그대로 보입니다. 마지막으로 고른 모드는 브라우저가 기억합니다.
- **발표·전시 때 시간 고정:** 주소 뒤에 `?stockholm=12:00`을 붙이면 그곳 시각을 정오로 고정합니다.
  예) `https://offloop2026.github.io/photo-paper/?stockholm=12:00`
- 장소·기준은 `script.js`의 `PLACE`, `SUN_DARK_BELOW`, `SUN_BRIGHT_ABOVE`, `SUN_DARKEST`에서 바꿉니다. (해 시각은 근사 계산이라 실제와 몇 분 차이 날 수 있음)

## 타인의 흔적 (공용 흔적 켜기)
모든 방문자가 남긴 자국을 같은 사진 위에 함께 쌓으려면 무료 데이터베이스(Supabase)를 한 번 연결해야 합니다. 연결 전에는 자국이 각자의 화면에만 남습니다.

1. https://supabase.com 에서 가입 → **New project** (이름 아무거나, 지역은 Northeast Asia (Seoul) 추천, 비밀번호는 아무거나 저장)
2. 왼쪽 메뉴 **SQL Editor** → 아래를 붙여 넣고 **Run**
   ```sql
   create table traces (
     id bigint generated always as identity primary key,
     created_at timestamptz default now(),
     photo text not null check (char_length(photo) <= 60),
     x real not null check (x between -3 and 3),
     y real not null check (y between -3 and 3),
     w real not null check (w between 0 and 4),
     h real not null check (h between 0 and 4),
     color text not null check (color ~ '^#[0-9a-fA-F]{6}$')
   );
   alter table traces enable row level security;
   create policy "누구나 읽기" on traces for select using (true);
   create policy "누구나 남기기" on traces for insert with check (true);
   ```
3. **Project Settings → API** 에서 `Project URL`과 `anon public` 키를 복사해 `script.js`의 `SHARED`에 넣기
   ```js
   const SHARED = { url: "https://xxxx.supabase.co", key: "eyJ...", table: "traces", limit: 400, every: 20 };
   ```
4. 커밋하고 푸시. 이제 누가 색지를 옮기면 그 자국이 모든 방문자 화면에 20초 안에 나타납니다.
- 자국은 사진마다 따로 쌓이고, 다른 사람의 자국은 조금 더 옅게 보입니다.
- anon 키는 공개돼도 되는 키입니다(위 규칙상 읽기·추가만 가능, 수정·삭제 불가). 자국을 지우고 싶으면 Supabase의 **Table Editor**에서 직접 지우세요.

## 누구나 접속하게 공개하기
안티그라비티 에이전트에게 예를 들어 이렇게 요청하면 됩니다:
> 이 폴더를 GitHub 저장소로 만들고 GitHub Pages로 배포해 줘.
Netlify Drop(app.netlify.com/drop)에 폴더를 끌어다 놓는 방법도 가장 간단합니다.
