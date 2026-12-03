# 21st.dev 컴포넌트 적용 기록

확인일: 2026-12-03

After Bell의 혜택 탐색과 필터 해제를 개선하기 위해 21st.dev 플러그인에서 실제 컴포넌트를 검색하고 소스를 조회했다. 기존 React, `motion/react`, `lucide-react`와 일반 CSS에 맞게 필요한 동작을 적용했다. 화면의 가격·날짜·대상은 기존 검증 데이터에서 가져오며, 컴포넌트 데모의 예시 데이터는 사용하지 않는다.

## 적용한 컴포넌트

### Segmented Tabs

- 작성자: Micka Touillaud, `@micka_design`
- [21st.dev 원본 페이지](https://21st.dev/@micka_design/components/tabs-base)
- 원본 demo ID: `26923`
- [원본 registry](https://www.fluidfunctionalism.com/r/base/tabs.json)
- [MIT 라이선스](https://github.com/mickadesign/fluid-functionalism/blob/main/LICENSE)
- 적용 파일: `components/ui/segmented-control.tsx`

선택된 항목을 따라 이동하는 인디케이터와 명확한 선택 상태를 가져왔다. 원본의 Base UI 탭 패널 및 공통 provider 대신, 하나의 혜택 목록을 거르는 네이티브 버튼과 `aria-pressed`를 사용한다. 각 컨트롤의 애니메이션 ID는 분리한다. 방향키·Home·End를 지원하며, 선택 항목이 가로 목록 밖에 있을 때 해당 목록만 스크롤한다. 페이지 전체를 이동시키지 않는다. 모션 감소 설정에서는 이동 애니메이션을 생략한다.

### Filter Toolbar

- 작성자: Elia Kuratli, `@kuratlielia`
- [21st.dev 원본 페이지](https://21st.dev/@kuratlielia/components/filter-toolbar)
- 원본 demo ID: `35030`
- [원본 registry](https://raw.githubusercontent.com/kuratlielia/arc-library/main/public/r/filter-toolbar.json)
- [MIT 라이선스](https://github.com/kuratlielia/arc-library/blob/main/LICENSE)
- 적용 파일: `components/ui/filter-toolbar.tsx`

현재 적용한 조건을 개별적으로 해제하는 칩, 모두 초기화, 삭제 후 포커스 복귀 패턴을 가져왔다. 지역과 카테고리 입력은 After Bell의 컨트롤을 사용하므로 원본의 중첩 메뉴를 포함하지 않았다. 칩은 줄바꿈 가능한 일반 문서 흐름을 유지하고, 동작 결과를 짧은 위치·투명도 애니메이션으로 보여준다. 포커스를 가진 칩이 사라지면 인접한 칩이나 검색 입력으로 이동한다. 첫 서버 렌더링에는 칩을 숨기지 않는다.

## 참고만 한 컴포넌트

[Spec Sheet](https://21st.dev/@isaiahbjork/components/spec-sheet), 작성자 `@isaiahbjork`, demo ID `39793`의 최대 세 항목 비교 및 동일 속성을 행으로 배치하는 흐름을 검토했다. 조회 당시 공식 페이지와 원본 registry에서 재사용 라이선스를 확인하지 못했으므로 이 컴포넌트의 소스는 앱에 복사하지 않았다. After Bell의 혜택 비교는 기존 데이터와 자체 구현을 사용한다.

## 출처 보존

사용한 두 컴포넌트의 저작권과 MIT 허가문은 저장소 루트의 [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md)에 보관한다. 원본 미리보기 이미지·영상, 데모 제품 자료는 사이트에 복제하지 않는다. 조회한 전체 소스 스냅샷은 조사용 중간 파일이며 배포 파일에 포함하지 않는다.
