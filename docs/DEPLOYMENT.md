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
- vinext의 RSC/SSR/client 빌드 완료
- 동적 경로 `/`, `/api/benefits`, `/api/health` 생성 확인
- `main` 커밋으로 자동배포를 실행한 뒤 실제 URL과 모바일 UI를 검증할 예정
