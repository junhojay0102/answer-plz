# 중등 심화 레벨테스트 · 문항 해설

중1~중3 전 과정 최상위 심화 수학 레벨테스트 30문항의 **정답·단계별 핵심 풀이**를 QR로 여는 독립 정적 페이지입니다.
C15 라벨 프린터 앱(<https://junhojay0102.github.io/c15-printer/>)과는 저장소가 분리되어 있고, 인쇄는 앱의 `?title=&body=` 프리필 주소로만 연결됩니다.

- 해설 페이지: <https://junhojay0102.github.io/answer-plz/>
- 문항 바로 열기: `https://junhojay0102.github.io/answer-plz/?q=LT-21` (문항 코드 `LT-01` ~ `LT-30`)
- 시험지·정답지 PDF: QR을 찍으면 위 `?q=` 주소가 열립니다.

> **배포**: GitHub Pages 소스는 `gh-pages` 브랜치입니다. `git push origin main && git push origin main:gh-pages` 두 줄을 같이 실행합니다.

## 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 해설 페이지(정적, 빌드 없음). `?q=`·`?code=` 코드로 문항 라우팅, 목록·구간 필터·이전/다음 |
| `solutions.json` | 30문항 데이터(`meta` + `items`): 문제·정답·단계별 풀이·상세 풀이·라벨 제목/본문·그림 경로·`solutionUrl`·`c15Url` |
| `fig/` | 도형·그래프가 있는 문항의 흑백 그림 PNG |

각 문항의 **🖨️ C15 라벨로 바로 인쇄** 버튼은
`https://junhojay0102.github.io/c15-printer/?title=…&body=…&fsize=18` 로 이동해,
C15 앱의 `직접 쓰기` 탭에 라벨 제목·내용을 채우고 384px 미리보기를 띄웁니다(앱 안에 코드 입력 UI는 없음).

## 고치기

문항 내용은 `/workspace/work/leveltest/content.py` 의 `ITEMS` 가 원본이고,
`build_json.py` 가 이 저장소의 `solutions.json` 을, `make_pdfs.py` 가 시험지·정답지 PDF를 만듭니다.
`content.py` 의 `TEST_URL` 은 `https://junhojay0102.github.io/answer-plz/` 입니다.
