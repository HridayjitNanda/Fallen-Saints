import Link from "next/link";
import "./product.css";

export default function LoadingPiece() {
  return <main className="pd pd-loading" aria-busy="true">
    <Link href="/pieces-4" className="pd-brand">Fallen Saints</Link>
    <p role="status">Opening piece…</p>
  </main>;
}
