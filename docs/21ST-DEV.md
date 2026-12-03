# 21st.dev 컴포넌트 적용 기록

확인일: 2026-12-03

## 현재 개편의 범위

첫 UI 개선 이후 화면 전체를 다시 구성해 달라는 요청에 따라, 기존 티켓형 히어로와 날짜 스텁을 화면에서 제거하고 실제 21st.dev 소스로 셰이더 히어로, 내비게이션 독, 카드 표면, 행동 버튼, 검색 도구, 상세 시트와 비교표를 조합했다. **새로 적용한 출처는 8개**이며, 앞서 사용한 Segmented Tabs와 Filter Toolbar의 동작도 새 디자인에 맞춰 재구성했다.

모든 소스는 21st.dev 플러그인으로 검색·조회했다. React, `motion/react`, `lucide-react`와 일반 CSS에 연결했고, 이 개편을 위해 새로운 UI 프레임워크를 추가하지 않았다. 가격·날짜·대상은 실제 혜택 데이터에서 가져온다. 데모의 예시 인물·상품·가격이나 미리보기 이미지는 서비스 데이터로 사용하지 않는다.

## 새로 적용한 소스

| 구성 | 작성자·demo ID | 원본 | 라이선스 | 적용 위치 |
| --- | --- | --- | --- | --- |
| God Rays | Paper Design · 17973 | [21st](https://21st.dev/@paper-design/components/god-rays), [Paper Shaders](https://shaders.paper.design/god-rays) | Apache-2.0 | `components/ui/god-rays.tsx` |
| Animated Number | ibelick · 1429 | [21st](https://21st.dev/@ibelick/components/animated-number) | MIT | `components/graduation-hero.tsx`의 `AnimatedDay` |
| Spotlight | ibelick · 1500 | [21st](https://21st.dev/@ibelick/components/spotlight) | MIT | `components/ui/spotlight.tsx` |
| Dock | ibelick · 990 | [21st](https://21st.dev/@ibelick/components/dock) | MIT | `components/ui/navigation-dock.tsx` |
| Interactive Hover Button | dillionverma · 969 | [21st](https://21st.dev/@dillionverma/components/interactive-hover-button), [Magic UI](https://magicui.design/docs/components/interactive-hover-button) | MIT | `components/ui/interactive-button.tsx` |
| Search Toolbar Page Header | olewandowski1 · 26793 | [21st](https://21st.dev/@olewandowski1/components/page-header-5), [registry](https://7ovr.com/r/page-header-5.json) | MIT-0 | `components/dashboard.tsx` |
| Dialog, Sheet dialog | ebnsina · 43876 | [21st](https://21st.dev/@ebnsina/components/dialog), [Sina UI](https://github.com/ebnsina/sinaui) | MIT | `components/offer-dialog.tsx` |
| Table | originui · 95 | [21st](https://21st.dev/@originui/components/table), [Origin UI](https://originui.com/tables) | MIT | `components/compare-benefits.tsx` |

### 셰이더와 카운트다운

God Rays의 GLSL과 WebGL 렌더러를 유지하고 앰버·로즈·아이스 바이올렛 색상, 속도, 재생 제어와 오류 처리를 조정했다. 캔버스는 히어로의 장식 배경이며 실제 카운트다운과 안내 문구는 HTML로 남는다. DPR과 픽셀 예산, 화면 밖·숨긴 탭에서의 정지, GPU 자원 정리를 유지한다. 사용자가 배경을 멈출 수 있고 모션 감소 설정에서는 정지된 화면을 사용한다. 렌더러 실패 시 CSS 배경이 남는다.

Animated Number의 spring과 숫자 변환을 졸업 D-day에 연결했다. 처음부터 실제 서버 날짜 값으로 시작해 임의의 0에서 카운트업하지 않는다. 달력 날짜 기준 D-day와 실제 남은 일·시간·분·초를 구분하며, 목표는 2027-01-08 00:00 한국 시간이다.

### 독, 카드, 버튼

Dock의 포인터 거리 기반 확대, spring, label 동작을 가져왔다. native button으로 키보드 접근과 선택 상태를 제공하고, 모바일에는 이름을 계속 표시한다. 독 자체 높이는 56px이며 배치는 화면 크기에 따라 바뀐다.

Spotlight의 spring 기반 빛 추적을 카드 표면에 넣었다. 원본의 익명 이벤트 리스너 정리 문제를 고치고 touch 입력과 reduced motion을 처리했다. Interactive Hover Button은 점이 배경으로 확장되고 라벨이 교차하는 구조를 유지했다. 중복 라벨은 접근성 트리에서 숨기고 키보드 포커스에도 상태를 보여준다.

### 탐색 도구와 상세·비교

Search Toolbar Page Header의 제목·행동·검색·상태·정렬·보기 전환 구성을 실제 필터 상태에 연결했다. 기존 프리미티브 의존성 대신 프로젝트의 native controls를 사용한다. 전체 탐색 화면은 카테고리 사이드바와 카드/목록 전환을 중심으로 새로 구성했다.

Sina UI Dialog의 native modal과 edge sheet, 배경에서 시작하고 끝난 클릭만 닫는 pointer guard를 상세에 적용했다. 데스크톱은 오른쪽 시트, 모바일은 아래에서 열리는 시트이며 헤더·주요 행동을 유지하고 본문만 스크롤한다. 기존 공유·찜·비교·뒤로 가기 콜백을 연결한다.

Origin UI Table의 named table primitives를 비교표에 적용했다. 같은 혜택 속성을 행으로 읽도록 구성하며 헤더와 항목 열을 고정한다. 모바일의 가로 이동은 표 내부에서만 처리한다. 데모 표의 데이터는 사용하지 않는다.

## 이전 적용 소스의 현재 역할

### Segmented Tabs

- 작성자: Micka Touillaud, `micka_design`; demo `26923`
- [21st 원본](https://21st.dev/@micka_design/components/tabs-base)
- [원본 registry](https://www.fluidfunctionalism.com/r/base/tabs.json)
- [MIT 라이선스](https://github.com/mickadesign/fluid-functionalism/blob/main/LICENSE)
- 적용 파일: `components/ui/segmented-control.tsx`

선택 인디케이터와 방향키·Home·End 탐색을 유지하되 기존 보라색 탭의 표면·배치·간격을 새 카테고리 탐색에 맞췄다. native button의 `aria-pressed`로 선택 상태를 표현하며 가로 목록 이동은 해당 컨테이너 안에서 처리한다.

### Filter Toolbar

- 작성자: Elia Kuratli, `kuratlielia`; demo `35030`
- [21st 원본](https://21st.dev/@kuratlielia/components/filter-toolbar)
- [원본 registry](https://raw.githubusercontent.com/kuratlielia/arc-library/main/public/r/filter-toolbar.json)
- [MIT 라이선스](https://github.com/kuratlielia/arc-library/blob/main/LICENSE)
- 적용 파일: `components/ui/filter-toolbar.tsx`

적용 조건의 개별 해제, 모두 초기화, 삭제 후 포커스 복귀를 유지하고 표면과 글자·간격을 새 탐색 도구에 맞췄다. 중첩 메뉴나 데모 전용 필드는 포함하지 않는다.

## 조사한 범위와 채택하지 않은 후보

- 셰이더: 7개 검색에서 48개 결과를 검토하고 8개 전체 소스와 8개 미리보기를 확인했다. God Rays, Mesh Gradient, Liquid Metal, Silk, Aurora Flow, Arc Light, Beams Background, Ribbon Flow를 비교해 God Rays를 골랐다.
- 미니멀 UI: 7개 검색의 41개 결과에서 중복을 제외한 39개 후보를 살펴보고 7개 전체 소스를 확인했다. Dock·Spotlight·버튼·검색 도구·숫자 표현을 비교했다.
- 추가로 Flip Clock `20059`, Spotlight Card `47560` 소스를 읽었으나 최종 화면에는 사용하지 않았다. Dialog와 Table은 상세·비교 구현을 위해 별도로 조회했다.
- Nexus Animated Countdown `19328`은 조사용으로만 조회했다. 공개 저장소 배포에 맞는 재사용 범위를 확정하지 않아 소스를 앱에 복사하지 않았다.
- 초기 비교에서 검토했던 Spec Sheet `39793`도 소스를 사용하지 않았다. 현재 비교표는 위 Origin UI Table과 프로젝트의 혜택 비교 로직으로 구성한다.

이 기록은 실제로 조사한 범위를 나타내며 전체 카탈로그를 전부 검토했다는 뜻은 아니다.

## 라이선스와 출처 보존

[THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md)에 작성자·원본·적용 위치·변경 범위를 기록했다. Apache-2.0 전문과 원본 NOTICE, 각 MIT 전문 및 MIT-0 허가·면책 문구는 [licenses](../licenses)에 보관한다. God Rays 원문 상단의 출처와 변경 고지도 유지했다.

조회한 소스 스냅샷과 미리보기는 조사용 중간 자료다. 앱에는 실제 사용한 컴포넌트만 포함하고, 원본 미리보기 이미지·영상과 데모 제품 자료는 배포하지 않는다.

개편 이유와 검증 상태는 [전체 화면 재구성 기록](2026-12-03-visual-rebuild.md)에서 관리한다.
