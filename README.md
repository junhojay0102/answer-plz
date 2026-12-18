# 문항 해설 · 레벨테스트 30제 / 1권 도형 60제 / 과학 중1 개념 1회독 / 국어 탈내신 비문학

여러 문제집의 해설을 QR로 여는 독립 정적 페이지입니다. 상단 **교재 드롭다운**으로 책을 바꾸고,
검색창의 **자동완성**으로 교재명·문항 코드·낱말을 바로 찾습니다.

| 책 | 코드 | 문항 | QR 인쇄 |
| --- | --- | --- | --- |
| 레벨테스트 30제 (중1~3 최상위 심화) | `LT-01` ~ `LT-30` | 30 | 11~30번 |
| 1권 도형 집중 마스터 60제 | `G-01` ~ `G-60` | 60 | 상·에이급 40문항 |
| 🔬 과학 중1 개념 1회독 | `SC101` ~ `SC130` | 30 | 종이 학습지 30문항 전체 |
| 📖 국어 탈내신 교양 비문학 | `KR101` ~ `KR116` | 16 (객관식 12 + 서술형 4) | 종이 학습지 16문항 전체 |

- 해설 페이지: <https://junhojay0102.github.io/answer-plz/>
- 문항 바로 열기: `?q=G-15`, `?q=LT-21`, `?code=G-15`, `?code=SC101`, `?code=KR104`, `?q=SC105`
- 책 목록: `?book=wb1` (1권), `?book=lt` (레벨테스트), `?book=sc101` (과학), `?book=kr101` (국어)
- 검색창 입력 예:
  - `G-24`, `g24`, `28번`, `LT-15`, `SC101`, `KR104` → 해당 문항 해설로 바로 이동 (현재 교재 기준 번호는 `28번`처럼 숫자만)
  - `1권`, `도형`, `레벨테스트`, `과학`, `국어`, `비문학` → 교재 전환
  - `회전`, `닮음`, `내심`, `척추동물`, `광합성`, `롤스`, `아우라` → 문항 제목·단원·문제 본문에서 찾아 이동
  - (없는 낱말이면 “맞는 교재·문항이 없어요” 안내가 뜹니다. 현재 136문항에는 `켤레`가 들어간 문항이 없습니다.)

- **과학 중1 개념 1회독(`SC101`~`SC130`)**: 6단원 × 5문항 4지선다. 종이 학습지(`downloads/과학_중1_개념1회독_학습지_30제.pdf`)의 문항 QR이 `?code=SC101` 형식으로 이 페이지의 해당 문항을 연다. 목록 필터는 `1단원 생물` ~ `6단원 지권·광합성`.
- **국어 탈내신 교양 비문학(`KR101`~`KR116`)**: 4세트 × (객관식 3 + 서술형 1). 서술형 `KR104·KR108·KR112·KR116`은 단계별 카드가 `핵심 조건 → 답안 구조 잡기 → 채점 기준·근거 확인 → 최종 답(모범 답안 + 채점 기준)`으로 바뀌고, CTA에 **📝 study-lab에서 AI 서술형 첨삭받기**(`https://junhojay0102.github.io/study-lab/?code=KR104`) 버튼이 함께 붙는다. 목록 필터는 `1~4세트`·`객관식 12`·`서술형 4`.

C15 라벨 프린터 앱(<https://junhojay0102.github.io/c15-printer/>)과는 저장소가 분리되어 있고,
인쇄는 앱의 `?title=&body=&fsize=18` 프리필 주소로만 연결됩니다.
QR·OMR 앱이 쓰는 `?q=` 주소와 `?book=`·`?code=` 주소는 그대로 동작합니다(알 수 없는 파라미터도 보존).

> **배포**: GitHub Pages 소스는 `gh-pages` 브랜치입니다. `git push origin main && git push origin main:gh-pages` 두 줄을 같이 실행합니다.

## 단계별 풀이 (스포일러 방지)

문항 해설에 들어가면 **답은 가려져 있고 `1단계`만 열려 있습니다.**

`1단계 · 핵심 조건/개념`(열림) → `2단계 · 접근/식 세우기`(가림) → `3단계 · 상세 계산/풀이`(가림) → `최종 답`(가림)

- 각 단계 머리글을 누르면 펼쳐지고, 열린 단계 아래 `다음 단계 보기 →` 버튼으로 이어서 펼칠 수 있습니다.
- 닫힌 단계는 본문을 DOM에 아예 넣지 않아 화면·소스에서 정답이 보이지 않습니다.
- 단계 본문에 정답 값이 계산 결과로 나오면 `▢`(점선 표시)로 가려 두고, **최종 답**을 열면 함께 풀립니다(길이 1짜리 숫자는 가리지 않음).
- 기존 JSON(`steps[]`·`detail`·`answer`)은 클라이언트에서 매핑합니다: 1단계=`steps[0]`, 2단계=`steps[1]`, 3단계=`steps[2..]` + `detail`, 최종 답=`answer`. (2스텝 문항은 3단계=`detail`)
- 나중에 JSON에 `step1`/`step2`/`step3`(또는 `hint`) 필드를 직접 넣으면 그 값을 우선 사용합니다.
- 수식은 기존 한 줄 표기(`^`, `_`, `√`, `(a)/(b)`)를 그대로 쓰고, `x^2`는 위첨자·`a_n`은 아래첨자·`(a)/(b)`는 분수로 조판합니다. LaTeX가 섞여 와도 읽히는 기호로 바꿉니다.

## 📷 문제 찍기 (콴다식 단계별 풀이)

목록 화면의 `📷 문제 찍기` 버튼 또는 오른쪽 아래 떠 있는 버튼으로 엽니다.

1. **사진 찍기**(`<input capture="environment">`) / **앨범에서 고르기** → 8핸들 크롭·90° 회전 → `이 부분 풀기`
2. 크롭한 JPEG를 Gemini 비전 API(`gemini-3.5-flash-lite` 기본, 실패 시 `gemini-3.1-flash-lite`·`gemini-3.6-flash`·`gemini-flash-latest`)로 보내 아래 JSON을 받습니다.
   `{is_learning, subject, problem, step1, step2, step3, answer, answer_note}`
3. 결과도 **1단계만 열린 상태**로 표시하고, `2단계`·`3단계`·`최종 답`은 눌러야 열립니다.
4. 각 단계 아래 입력창으로 **추가 질문**(“왜 여기서 이 식을 써?”)을 할 수 있고, 답은 그 단계 안에 쌓입니다.
5. Gemini로 가는 모든 프롬프트 맨 앞에는 C15 프린터 앱과 같은 **학습 전용 가드레일**이 붙습니다. 학습과 무관한 사진·질문은 거절 JSON만 돌려받아 화면에 “학습과 관련된 문제만 도울 수 있어요.”만 표시합니다.

### API 키 (C15 프린터 앱과 공유)

- 같은 주소(`https://junhojay0102.github.io`)라서 C15가 `localStorage`의 `c15_gemini_key`·`c15_gemini_model`에 저장한 키를 그대로 읽습니다. C15에 키가 있으면 따로 입력할 필요가 없습니다.
- 키가 없을 때만 찍기 화면에 `🔑 Gemini API 키` 칸이 보이고, 키가 있으면 헤더의 `🔑 키` 버튼(`?keys=1`)으로 엽니다.
- **🔐 키 암호화 백업·불러오기**는 C15와 같은 `keys.enc.json` 형식(PBKDF2-SHA256 60만회 + AES-256-GCM)입니다. `keys.js`가 C15의 `C15Keys`를 그대로 담고 있고, `https://junhojay0102.github.io/c15-printer/keys.enc.json`(또는 `./keys.enc.json`)을 조용히 확인해 비밀번호로 복호화해 불러옵니다. `?backup=1`로 열면 그 칸이 펼쳐진 채로 시작합니다.
- `keys.enc.json`이나 실제 키 값은 이 저장소에 넣지 않습니다.

## 구성 (추가)

| 파일 | 설명 |
| --- | --- |
| `ai.js` | Gemini 호출·프롬프트(가드레일 포함)·JSON 파싱·오류 메시지 |
| `keys.js` | C15 프린터 앱과 호환되는 `keys.enc.json` 암호화·복호화 모듈(`C15Keys`) |

QA 스크립트는 `/workspace/work/answer-plz-qa/qa.py`(360×800 Playwright, Gemini는 모킹), 스크린샷은 `/workspace/downloads/answer-plz-qa/`에 있습니다.

## 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 해설 페이지(정적, 빌드 없음). 교재 드롭다운·검색 자동완성, `?q=`·`?code=`·`?book=` 라우팅, 목록·구간 필터·이전/다음, 단계별 풀이 카드, 📷 문제 찍기 모달(크롭·결과·추가 질문·키 설정) |
| `solutions.json` | 레벨테스트 30문항(`LT-01`~`LT-30`) |
| `wb1_solutions.json` | 1권 도형 60문항(`G-01`~`G-60`). `chapter`·`advanced`(QR 여부)·`unit`·`difficulty` 포함 |
| `sc_solutions.json` | 🔬 과학 중1 개념 1회독 30문항(`SC101`~`SC130`). `chapter`(단원)·`unitNo`(1~6)·`answer`·`answerNote`·`step1/2/3` |
| `kr_solutions.json` | 📖 국어 탈내신 교양 비문학 16문항(`KR101`~`KR116`). `chapter`(세트)·`setNo`(1~4)·`essay`(서술형 4)·`studyUrl` |
| `fig/` | 레벨테스트 도형 그림 PNG |
| `wb1fig/` | 1권 도형 그림 PNG(300dpi, `g01.png`~`g60.png`, 개념 패턴 `c11`~`c32`) |

각 문항의 **🖨️ C15 라벨로 바로 인쇄** 버튼은
`https://junhojay0102.github.io/c15-printer/?title=…&body=…&fsize=18` 로 이동해,
C15 앱의 `직접 쓰기` 탭에 라벨 제목·내용을 채우고 384px 미리보기를 띄웁니다.

## 교재 추가하기

`index.html`의 `BOOKS` 배열에 한 항목만 추가하면 드롭다운·검색·URL(`?book=<id>`)이 자동으로 따라옵니다.

```js
{
  id: "wb2", file: "./wb2_solutions.json", prefix: "H", badge: "2권",
  name: "2권 대수 60제", full: "2권 대수 집중 마스터 60제",
  sub: "식·방정식·함수 · 60문항", count: "60문항",
  keys: ["2권", "대수", "함수", "60제"],       // 검색에 걸릴 별칭
  filters: [["all", "전체 60"], ["ch1", "Ch.1 1~20"], ["ch2", "Ch.2 21~40"], ["ch3", "Ch.3 41~60"]]
}
```

- `prefix`는 문항 코드 앞자리(`H-01`), `badge`는 드롭다운 배지입니다. 코드가 겹치지 않게 정합니다.
- 하이픈 없는 3자리 코드(`SC101`·`KR101`)를 쓰려면 책 항목에 `compact: true, codeBase: 100`을 넣습니다. 번호(`no`, 1부터)·`unitNo`·`setNo`·`essay` 필드로 필터(`u1`·`s1`·`choice`·`essay`)가 동작합니다.
- 서술형 문항은 `essay: true`, `answer: "모범 답안"`, `answerNote`(모범 답안 + 채점 기준), `studyUrl`(study-lab AI 첨삭 딥링크)을 넣습니다.
- 해설 데이터는 `/workspace/work/study-integration/build_answerplz.py`가 `work/study-lab/study-science.json`·`study-korean.json`에서 생성합니다.
- JSON은 기존 파일과 같은 형식(`meta`, `items[].code/no/summary/unit/difficulty/steps/detail…`)으로 올립니다.
- `?book=` 값은 `id`와 같습니다. `?q=` 코드는 접두어로 교재를 찾으므로 기존 QR은 그대로 살아 있습니다.

## 고치기

- 레벨테스트: `/workspace/work/leveltest/content.py` → `build_json.py`, `make_pdfs.py`
- 1권 도형 60제: `/workspace/work/wb1/ch{1,2,3}_content.py`(문항), `ch{1,2,3}_figs.py`(도형),
  `concepts.py`(개념 사전), `make_pdf.py`(PDF), `build_json.py`(`wb1_solutions.json`),
  `verify_ch{1,2,3}.py`(정답 검산)
