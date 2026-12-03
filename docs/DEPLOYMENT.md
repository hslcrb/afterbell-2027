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
