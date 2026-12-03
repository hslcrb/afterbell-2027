import Link from "next/link";
export default function NotFound() {
  return <main className="error-page"><span className="error-number">404</span><h1>이 페이지는 종이 울리고 떠났어요.</h1><p>수험표 혜택은 아직 여기 있어요.</p><Link className="primary-button" href="/">혜택 둘러보기</Link></main>;
}
