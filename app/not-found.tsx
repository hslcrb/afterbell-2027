import Link from "next/link";
export default function NotFound() {
  return <main className="error-page"><span className="error-number" aria-hidden="true">404</span><h1>찾는 페이지가 없어요.</h1><p>혜택 목록에서 다음 약속을 찾아볼까요?</p><Link className="primary-button" href="/">혜택 목록으로 돌아가기</Link></main>;
}
