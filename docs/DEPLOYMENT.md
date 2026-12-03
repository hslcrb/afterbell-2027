# 배포 기록

## 최초 연결: 2026-12-03

- GitHub: hslcrb/afterbell-2027
- 최초 구현 커밋: 403c9ea333def1edfe57d783aef3ffb0cdad468f
- Cloudflare Worker: afterbell-2027
- 기본 주소: https://afterbell-2027.dlghtp581.workers.dev
- 사용자 도메인: https://afterbell.rhee.life
- 운영 브랜치: main
- 자동빌드: Cloudflare Workers Builds (`auto_build_enabled: true`)
- Build: `npm run check && npm run build:vinext`
- Deploy: `npm run deploy -- --skip-build`
- Node: 24.22.3
- GitHub Actions: 사용하지 않음

## 배포 전 검증

- TypeScript 검사 통과
- 한국 자정 경계, 미확인/예정 상태, 졸업 날짜 차이, 83개 데이터 무결성 검사 통과
- 표준 Next.js 프로덕션 빌드 완료
- vinext의 RSC/SSR/client 빌드 완료
- 동적 경로 `/`, `/api/benefits`, `/api/health` 생성 확인
- Vite 및 전이 의존성 패치 후 `npm audit` 취약점 0건

## 최초 공개 배포 확인

- 소스 커밋: `b7a56b24e4795de8410f5b3a6baa224e5e17c499`
- 성공한 빌드: `ab15381c-e4a9-4aad-8755-20a9ddea812b`
- Worker 버전: `28549efd-27a0-453d-abc1-1e45a67f469d`
- Cloudflare 빌드 상태 `stopped`, 결과 `success` 확인
- 사용자 도메인과 workers.dev 주소의 `/api/health`가 모두 HTTP 200, 83개 혜택과 실제 서버 시각 반환
- 두 도메인의 `/api/benefits?status=available`이 HTTP 200, 현재 이용 가능 상태인 55개 반환

첫 GitHub push는 자동으로 빌드를 시작했으나, 연결 전에 API로 만든 임시 Worker를 보호하는 배포 검사에서 중단됐다. Worker 원문이 이 프로젝트의 임시 안내 문구인지 확인한 뒤 최초 공개 배포에만 `cf deploy --prebuilt --force`를 적용했다. 성공 후 배포 명령을 즉시 `npm run deploy -- --skip-build`로 복구했다. 일반 자동배포에는 강제 덮어쓰기를 사용하지 않는다.

## 실제 사이트 UI 검증

2026-12-03에 `https://afterbell.rhee.life`에서 확인했다.

- 데스크톱과 390×844 모바일 화면의 카운트다운, 카드, 상세 패널 확인
- 모바일 문서의 너비와 스크롤 너비가 같아 가로 넘침 없음 확인
- 한국 날짜 기준 D-36과 실제 남은 시간의 별도 표시 확인
- 에버랜드 검색, 상세 링크 열기, 새로고침 후 상세 복원 확인
- 찜 저장, 새로고침 후 유지, 찜 목록 필터와 목록 복사 성공 확인
- CGV가 기본 목록에서 제외되고, 종료 혜택 포함 시 11월 30일 종료로 표시됨 확인
- 검증용 찜과 필터를 초기화하고 브라우저 화면 크기 복구
- 모바일에서 아이콘만 보이는 상단 공유 버튼에 접근 가능한 이름 추가

새 커밋의 빌드·배포 결과는 Cloudflare Workers Builds 기록에서 확인한다. 금액·행사 원문의 갱신은 수동 검토이며, 한국 날짜에 따른 기간 상태만 자동으로 계산된다.

## 21st.dev UI·UX 개선: 2026-12-03

- 구현 커밋: `a900d3ce9854f2ac40b247cd5f39698d390d758b`
- 자동 빌드: `07451bc2-66dc-4f6e-9cb7-5063440c498b`
- Worker 버전: `7b375593-b5a1-40c1-82b6-2124060e5228`
- GitHub REST API로 커밋과 브랜치 참조를 갱신했고, Cloudflare가 `push_event`를 받아 자동 빌드·배포했다.
- 타입 검사, 테스트 12개, Cloudflare용 빌드 및 일반 배포 명령이 모두 성공했다.
- 실서비스에서 필터 조합과 개별 해제, 55/5/23개 상태 분리, 펼친 24개 목록의 상세 복귀, 동일 ID를 전달하는 공유 링크, 최대 3개 비교를 확인했다.
- 모바일에서 입력 16px, 비교표 내부 스크롤, 하단 메뉴와 비교 바 분리, 찜·탐색 전환을 확인했다.

상세한 변경 이유와 브라우저 확인 결과는 [UI·UX 개선 기록](2026-12-03-ux.md)에 남겼다. 컴포넌트 출처와 적용 범위는 [21st.dev 적용 기록](21ST-DEV.md)에서 확인할 수 있다.

### 모바일 카운트다운 최종 보정

- 수정 커밋: `9230fdff0a7aad04e557b8a4d83951ae2a3d89e5`
- 자동 빌드: `ddcd73ad-0612-4b61-9681-4b82d0a31049` (`success`)
- Worker 버전: `8577dd21-9a44-4ff2-98dd-12ec3d014a97`
- 타입 검사, 테스트 12개, 빌드와 배포가 다시 통과했다.
- 390×844와 320×760의 실제 브라우저 화면에서 숫자 잘림이 해소됐고, 문서의 가로 넘침도 없었다.
- 브라우저를 기본 데스크톱 크기로 복구하고 티켓 배치를 확인했다. 검증용 찜과 비교 선택은 남기지 않았다.
