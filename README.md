# 문항 해설 · 레벨테스트 30제 / 1권 도형 60제

두 권의 문제집 해설을 QR로 여는 독립 정적 페이지입니다. 상단 탭으로 두 책을 전환합니다.

| 책 | 코드 | 문항 | QR 인쇄 |
| --- | --- | --- | --- |
| 레벨테스트 30제 (중1~3 최상위 심화) | `LT-01` ~ `LT-30` | 30 | 11~30번 |
| 1권 도형 집중 마스터 60제 | `G-01` ~ `G-60` | 60 | 상·에이급 40문항 |

- 해설 페이지: <https://junhojay0102.github.io/answer-plz/>
- 문항 바로 열기: `?q=G-15`, `?q=LT-21`
- 책 목록: `?book=wb1` (1권), `?book=lt` (레벨테스트)
- 검색창에는 `G-15`, `15`(현재 탭 기준), `LT-21` 모두 넣을 수 있습니다.

C15 라벨 프린터 앱(<https://junhojay0102.github.io/c15-printer/>)과는 저장소가 분리되어 있고,
인쇄는 앱의 `?title=&body=&fsize=18` 프리필 주소로만 연결됩니다.

> **배포**: GitHub Pages 소스는 `gh-pages` 브랜치입니다. `git push origin main && git push origin main:gh-pages` 두 줄을 같이 실행합니다.

## 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 해설 페이지(정적, 빌드 없음). 책 전환 탭, `?q=`·`?code=`·`?book=` 라우팅, 목록·구간 필터·이전/다음 |
| `solutions.json` | 레벨테스트 30문항(`LT-01`~`LT-30`) |
| `wb1_solutions.json` | 1권 도형 60문항(`G-01`~`G-60`). `chapter`·`advanced`(QR 여부)·`unit`·`difficulty` 포함 |
| `fig/` | 레벨테스트 도형 그림 PNG |
| `wb1fig/` | 1권 도형 그림 PNG(300dpi, `g01.png`~`g60.png`, 개념 패턴 `c11`~`c32`) |

각 문항의 **🖨️ C15 라벨로 바로 인쇄** 버튼은
`https://junhojay0102.github.io/c15-printer/?title=…&body=…&fsize=18` 로 이동해,
C15 앱의 `직접 쓰기` 탭에 라벨 제목·내용을 채우고 384px 미리보기를 띄웁니다.

## 고치기

- 레벨테스트: `/workspace/work/leveltest/content.py` → `build_json.py`, `make_pdfs.py`
- 1권 도형 60제: `/workspace/work/wb1/ch{1,2,3}_content.py`(문항), `ch{1,2,3}_figs.py`(도형),
  `concepts.py`(개념 사전), `make_pdf.py`(PDF), `build_json.py`(`wb1_solutions.json`),
  `verify_ch{1,2,3}.py`(정답 검산)
