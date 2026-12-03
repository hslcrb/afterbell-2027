# After Bell · 수험표의 다음 장

수능을 마친 친구들과 혜택을 찾고 공유하는 한국어 대시보드입니다. 상단은 **2027년 1월 8일 졸업 카운트다운**, 하단은 **2027학년도 수험생 혜택 83건**입니다.

- 사이트: https://afterbell.rhee.life
- 기본 배포 주소: https://afterbell-2027.dlghtp581.workers.dev
- 조사 기준: **2026-12-03 / Asia/Seoul**
- 출처 목록: [docs/SOURCES.md](docs/SOURCES.md)
- 데이터: [data/benefits.json](data/benefits.json)
- 개발기: [docs/2026-12-03-development.md](docs/2026-12-03-development.md)
- 전체 UI 재구축: [docs/2026-12-03-visual-rebuild.md](docs/2026-12-03-visual-rebuild.md)

## 제공하는 기능

- 한국 날짜 기준 D-day와 초 단위 실제 남은 시간. 졸업식 시작 시각은 미정이며 카운트다운은 해당 날짜의 00:00 기준입니다.
- 브랜드·혜택·지역 검색, 7개 분야, 지역 선택, 가격·이름·마감일 정렬.
- 곧 마감, 친구와 함께, 찜한 혜택 필터. 기본 화면은 이용 가능한 혜택만 표시하며 확인 필요·종료 항목은 상태 선택에서 볼 수 있습니다.
- 상세 조건, 필요한 증빙, 동반인 범위, 발권·탑승 기한, 공식 안내와 보도 출처.
- 브라우저에 보관하는 찜 목록, 개별 혜택 링크, 현재 필터 링크, 같은 항목이 열리는 공유 모음 링크.
- 최대 3개 혜택을 가격·동반 조건·기한·준비물·출처 상태로 비교.
- 실제 21st.dev God Rays 셰이더와 Animated Number를 조합한 전체 폭 졸업 히어로. 배경 일시정지, 화면 밖 렌더링 정지, WebGL 대체 화면 제공.
- Spotlight 혜택 카드, 확대되는 Dock 내비게이션, Interactive Hover Button, 검색 툴바를 조합한 새 인터페이스.
- 카테고리 사이드바, 카드·리스트 보기 전환, 개별 해제 가능한 필터 칩과 키보드 포커스 복귀.
- 오른쪽 상세 시트, 고정 헤더·항목명을 갖춘 비교표, 모바일 하단 탐색, 키보드 접근, 모션 감소 설정 지원.
- 동적 서버 렌더링과 `/api/benefits`, `/api/health`.

## 자료의 범위

놀이공원 15, 영화 5, 공연·전시 23, 외식·카페 16, 여행 13, 쇼핑·통신 8, 생활·교육 3건을 정리했습니다. 같은 브랜드라도 신청 조건이 다른 혜택은 개별 항목으로 구분했습니다. 일반 청소년·신규회원 행사도 자격을 명시해 포함했습니다.

2026-12-03 기준으로 기간·조건을 확인한 진행 항목 55건, 종료 23건, 확인 필요 5건입니다. 개별 매장의 재고, 선착순 쿠폰 잔여 수량, 공연 잔여석은 보장하지 않습니다. 모든 업체를 망라했다는 뜻은 아닙니다.

`sourceType`은 공식 안내(`official`), 언론 보도(`news`), 참고 자료(`reference`)를 구분합니다. 날짜나 원문에 미확인 사항이 있으면 `verification: needs-check`로 둡니다. 지난 수능 행사를 올해 행사로 바꾸지 않습니다.

**기간 상태는 현재 한국 날짜로 자동 계산됩니다. 행사 정보 자체의 재조사는 수동입니다.** 확인일을 바꾸려면 실제 원문을 다시 읽고 조건을 갱신해야 합니다. 항공권은 발권 마감을 종료일로 보고 탑승 종료일은 별도 필드에 저장합니다. 공연은 사전예매를 막지 않도록 공연일을 이용 시작일로 오인하지 않습니다.

## 실행

Node.js 22 또는 24 LTS를 사용합니다. 의존성 버전과 잠금 파일을 함께 고정합니다.

```sh
npm ci
npm run prepare-assets
npm run dev
```

표준 Next.js 개발 서버는 3000번 포트를 사용합니다. Cloudflare 런타임에서는 다음 명령을 사용합니다.

```sh
npm run dev:vinext
npm run typecheck
npm test
npm run build:vinext
npm run deploy -- --skip-build
```

표준 Next.js `npm run build`도 유지합니다. Cloudflare 배포에서는 공식 권장 경로인 vinext를 통해 동일한 App Router 코드를 Workers에 빌드합니다. `cloudflare.config.ts`를 사용하며 Wrangler 설정은 추가하지 않습니다.

## 자동배포

Cloudflare Workers Builds가 GitHub의 `main` 변경을 감지해 빌드·배포합니다. GitHub Actions를 사용하지 않습니다.

- Build: `npm run check && npm run build:vinext`
- Deploy: `npm run deploy -- --skip-build`
- Root: `/`
- Production branch: `main`

Cloudflare가 보관하는 기존 빌드 자격 증명으로 배포하며, 저장소에는 비밀값을 넣지 않습니다. 초기 배포 및 확인 결과는 [DEPLOYMENT.md](docs/DEPLOYMENT.md)에 기록합니다.

## 데이터 수정

`data/benefits.json`을 수정하고 `lib/benefits.ts`의 `dataUpdatedAt`을 실제 조사 날짜로 갱신합니다. 각 항목은 고유 ID, 분야, 지역, 혜택, 대상, 동반 조건, 증빙, 원문 출처, 확인일을 가져야 합니다. 미확인 날짜·가격은 `null`로 남깁니다. 가격 필드에는 결제할 입장료만 넣고, 할인액이나 경품 가액은 넣지 않습니다.

```text
/api/benefits?q=에버랜드
/api/benefits?category=놀이공원&status=available
/api/benefits?region=서울
/api/benefits?ids=everland,seoulland
/api/health
```

API는 요청 시각, 한국 날짜, 조사일, 항목별 상태를 반환합니다. `status`는 active, ending, upcoming, expired, uncertain, available, all을 지원합니다. `available`은 active와 ending의 합집합입니다.

## 글꼴·개인정보

Wanted Sans 원본 웹폰트와 SIL OFL 라이선스를 사용합니다. 빌드 시 고정된 공식 커밋에서 원본 파일을 받고 SHA-256을 확인합니다. 제공할 때는 사이트 자체에서 호스팅합니다. 라이선스와 출처는 `public/fonts/wanted-sans`에 있습니다.

회원가입이나 수험표 업로드는 없습니다. 찜 목록은 이 브라우저의 localStorage에 저장합니다. 사람에게 메시지를 자동 전송하지 않으며, 공유 기능으로 링크 또는 내용을 사용자가 전달합니다.

## UI와 공유 흐름

21st.dev 컴포넌트 적용 내역과 원본은 [21ST-DEV.md](docs/21ST-DEV.md), 저작권 표기는 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)에 있습니다. 기존 Motion과 CSS로 조정했으며 추가 UI 런타임 의존성은 없습니다.

?list=everland,seoulland 같은 공유 모음 링크는 검증된 혜택 ID를 담습니다. 받는 사람의 찜 목록과 무관하게 같은 항목을 보여주며, 내 찜에 모두 담기는 직접 누를 때만 저장합니다. 종료·확인 필요 항목은 공유·비교 화면에서도 원래 상태를 유지합니다. 공유 링크 자체에 개인정보나 저장 계정은 포함되지 않습니다.

초 단위 시간 상태는 졸업 히어로 내부에서만 갱신되며 셰이더는 별도로 유지됩니다. 목록의 상태는 한국 자정과 탭 재진입 때 갱신하며, 상세를 닫거나 뒤로 가도 더 보기로 펼친 목록이 유지됩니다.
