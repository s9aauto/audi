# s9aauto/audi — 아우디 정비제원 페이지 (아임웹 jsDelivr 로더용)

`s9aauto/bmw` · `s9aauto/benz` 와 같은 구조입니다. 아임웹 코드 위젯에는 **로더 2줄**만 두고, 실제 화면·동작(CSS·JS)은 이 저장소의 `pages/` 파일이 jsDelivr로 서빙됩니다.
파일을 고쳐 push 한 뒤 퍼지 주소를 한 번 열면 20개 차종 페이지가 한 번에 반영됩니다 (아임웹은 손대지 않음).

> **현재 상태 (2026-12-15)**: 로더·차종 선택 화면·분리 도구까지 올라가 있고, `pages/<key>.css|js` 차종 번들 20개는 원본 HTML을 분리해 곧 추가합니다. 번들이 올라오기 전에는 아임웹 위젯을 바꾸지 마세요 (`?series=` 로 열면 '불러오지 못했습니다' 안내만 나옵니다).

| 폴더 | 내용 |
|---|---|
| `pages/<key>.css` · `pages/<key>.js` | 차종별 번들 20개 (a1 a3 a4 a5 a6 a7 a8 · q2 q3 q5 q7 q8 · etron etrongt q4etron q8etron q6etron a6etron · tt r8) — 원본 `audi_<차종>_supabase_token_<날짜>.html` |
| `pages/loader.js` | 한 페이지 로더 — `?series=` 로 차종 번들 선택, 없으면 차종 선택 화면 |
| `pages/select.css` · `pages/select.js` | 아우디 차종 선택 화면 (아임웹 audi_select 위젯 디자인·검색·탭·이미지 그대로, 링크만 `?series=`) |
| `tools/split_loader.py` | 단일 HTML → `pages/` 분리 스크립트 (토큰 리터럴 제거 · 차종 선택 주소를 로더 값으로) |
| `tools/pages_meta.json` | 20개 페이지의 키 · 루트 id · series · 아임웹 주소 · 세대 수 · 대표 이미지 (분리 시 참고용) |

## 권장: 한 페이지 로더 (아임웹 페이지 1개 · 주소의 ?series= 로 차종 선택)
```html
<section id="s9-audi-page" data-token="(회원 토큰)"></section>
<script src="https://cdn.jsdelivr.net/gh/s9aauto/audi@main/pages/loader.js"></script>
```
- `s9a.co.kr/audi_select?series=a4` → A4, `?series=q5` → Q5 (`?series=A4` · `?series=audi_a4` · `?series=a4_data` · `?s=q7` · `?series=e-tron` · `?series=q4e-tron_data` · `#tt` 도 인식)
- `?series=` 가 없으면 같은 자리에 **아우디 차종 선택** 화면(`select.css/js`)을 띄움 → 카드를 누르면 `?series=` 가 붙어 열림
- 그래서 **`s9a.co.kr/audi_select` 페이지의 코드 위젯을 이 2줄로 바꾸면 끝** — 선택 화면과 20개 차종 제원이 한 페이지(`/audi_select?series=a4` …)에서 동작. 제원 화면의 "아우디 차종 선택" 버튼은 같은 페이지(`?series=` 없이)로 돌아옴
- 기존 차종별 페이지(`/a4_data` 등)를 남겨 두려면 그 페이지에 "차종별 로더"(아래) 를 넣거나, `/audi_select?series=a4` 로 보내면 됨
- 차종 카드의 이미지·연식·검색 보조어는 `select.js` 의 `audiModels` 에서 고침 (image 가 비어 있으면 차체 실루엣 아이콘)
- `loader.js` 가 `pages/<key>.css|js` 를 불러오므로 차종 번들을 바꿔도 아임웹은 그대로. 차종을 추가할 때만 `loader.js` 의 SERIES 와 `select.js` 의 `audiModels` 에 한 줄씩 추가

## (대안) 차종별 페이지 로더 (아임웹 페이지 20개 · 차종마다 `<key>` 와 루트 id 만 다름)
```html
<section id="s9-audi-a4-page" data-token="(회원 토큰)"></section>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/s9aauto/audi@main/pages/a4.css">
<script src="https://cdn.jsdelivr.net/gh/s9aauto/audi@main/pages/a4.js"></script>
```
| key | 루트 id | 아임웹 페이지 |
|---|---|---|
| a1 · a3 · a4 · a5 · a6 · a7 · a8 | `s9-audi-a1-page` … `s9-audi-a8-page` | `/a1_data` … `/a8_data` |
| q2 · q3 · q5 · q7 · q8 | `s9-audi-q2-page` … `s9-audi-q8-page` | `/q2_data` … `/q8_data` |
| etron · etrongt · q4etron · q8etron · q6etron · a6etron | `s9-audi-etron-page` · `s9-audi-etrongt-page` · `s9-audi-q4etron-page` … | `/e-tron_data` · `/e-trongt_data` · `/q4e-tron_data` · `/q8e-tron_data` · `/q6e-tron_data` · `/a6e-tron_data` |
| tt · r8 | `s9-audi-tt-page` · `s9-audi-r8-page` | `/tt_data` · `/r8_data` |

- 키에는 하이픈이 없습니다(`etron`, `q4etron`). 아임웹 주소(`e-tron_data`)와 원본 파일명(`audi_e-tron_supabase_token_….html`)에는 하이픈이 있습니다 — 로더가 `?series=e-tron` 도 `etron` 으로 알아듣습니다.
- **회원 토큰은 저장소에 없습니다.** 루트 `<section>` 의 `data-token` 으로 넣습니다 (없으면 콘솔 경고 + 데이터 조회 실패). 공개 저장소이므로 토큰·관리자 키는 절대 커밋하지 않습니다.
- 루트 `<section>` 을 빼먹으면 스크립트가 제자리에 만들지만, 토큰을 넣으려면 직접 두는 쪽이 맞습니다.

## 수정 → 반영 순서
1. 원본 HTML(`audi_<차종>_supabase_token_<날짜>.html`, 비공개 보관)을 고침
2. `python3 tools/split_loader.py --out pages dist/audi_*_supabase_token_*.html`
3. `git add pages && git commit && git push`
4. 퍼지(캐시 비우기) — 브라우저에서 한 번씩 열기. 안 열면 최대 12시간 뒤 반영
   - `https://purge.jsdelivr.net/gh/s9aauto/audi@main/pages/a4.js`
   - `https://purge.jsdelivr.net/gh/s9aauto/audi@main/pages/a4.css`
   - (바꾼 차종마다 .js/.css 둘 다 · `loader.js`·`select.js`·`select.css` 를 고쳤으면 그것도)
5. 되돌리기: GitHub 에서 이전 커밋으로 revert 후 다시 퍼지

## 데이터·서버
- Supabase 프로젝트 Edge Function: `catalog`(제원·소모품·오일·작업시간·클리닝) · `labor-search` · `method-docs`(작업 매뉴얼) · `known-issues`(트러블노트) · `ai-search` · `labor-request`(수정요청 접수) — 벤츠·BMW 와 공용, `series = audi_<차종>` 으로 구분
- 데이터 수정은 Supabase 표에서 직접 → 페이지 즉시 반영 (페이지 파일 수정 불필요)
