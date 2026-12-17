# 문항 해설 · 레벨테스트 30제 / 1권 도형 60제

여러 문제집의 해설을 QR로 여는 독립 정적 페이지입니다. 상단 **교재 드롭다운**으로 책을 바꾸고,
검색창의 **자동완성**으로 교재명·문항 코드·낱말을 바로 찾습니다.

| 책 | 코드 | 문항 | QR 인쇄 |
| --- | --- | --- | --- |
| 레벨테스트 30제 (중1~3 최상위 심화) | `LT-01` ~ `LT-30` | 30 | 11~30번 |
| 1권 도형 집중 마스터 60제 | `G-01` ~ `G-60` | 60 | 상·에이급 40문항 |

- 해설 페이지: <https://junhojay0102.github.io/answer-plz/>
- 문항 바로 열기: `?q=G-15`, `?q=LT-21`, `?code=G-15`
- 책 목록: `?book=wb1` (1권), `?book=lt` (레벨테스트)
- 검색창 입력 예:
  - `G-24`, `g24`, `28번`, `LT-15` → 해당 문항 해설로 바로 이동 (현재 교재 기준 번호는 `28번`처럼 숫자만)
  - `1권`, `도형`, `레벨테스트` → 교재 전환
  - `회전`, `닮음`, `내심`, `외심` → 문항 제목·단원·문제 본문에서 찾아 이동
  - (없는 낱말이면 “맞는 교재·문항이 없어요” 안내가 뜹니다. 현재 90문항에는 `켤레`가 들어간 문항이 없습니다.)

C15 라벨 프린터 앱(<https://junhojay0102.github.io/c15-printer/>)과는 저장소가 분리되어 있고,
인쇄는 앱의 `?title=&body=&fsize=18` 프리필 주소로만 연결됩니다.
QR·OMR 앱이 쓰는 `?q=` 주소와 `?book=`·`?code=` 주소는 그대로 동작합니다(알 수 없는 파라미터도 보존).

> **배포**: GitHub Pages 소스는 `gh-pages` 브랜치입니다. `git push origin main && git push origin main:gh-pages` 두 줄을 같이 실행합니다.

## 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 해설 페이지(정적, 빌드 없음). 교재 드롭다운·검색 자동완성, `?q=`·`?code=`·`?book=` 라우팅, 목록·구간 필터·이전/다음 |
| `solutions.json` | 레벨테스트 30문항(`LT-01`~`LT-30`) |
| `wb1_solutions.json` | 1권 도형 60문항(`G-01`~`G-60`). `chapter`·`advanced`(QR 여부)·`unit`·`difficulty` 포함 |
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
- JSON은 기존 파일과 같은 형식(`meta`, `items[].code/no/summary/unit/difficulty/steps/detail…`)으로 올립니다.
- `?book=` 값은 `id`와 같습니다. `?q=` 코드는 접두어로 교재를 찾으므로 기존 QR은 그대로 살아 있습니다.

## 고치기

- 레벨테스트: `/workspace/work/leveltest/content.py` → `build_json.py`, `make_pdfs.py`
- 1권 도형 60제: `/workspace/work/wb1/ch{1,2,3}_content.py`(문항), `ch{1,2,3}_figs.py`(도형),
  `concepts.py`(개념 사전), `make_pdf.py`(PDF), `build_json.py`(`wb1_solutions.json`),
  `verify_ch{1,2,3}.py`(정답 검산)
