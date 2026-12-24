import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page wrap center">
      <div className="eyebrow" style={{ justifyContent: "center" }}>
        <span className="dot" />404 — lost in the current
      </div>
      <h1 style={{ fontSize: "clamp(60px,10vw,140px)", letterSpacing: "-.06em", margin: "24px 0" }}>
        4<em style={{ fontFamily: "Georgia,serif", fontWeight: 400, color: "var(--orange)" }}>0</em>4
      </h1>
      <p className="note" style={{ maxWidth: 420, margin: "0 auto 30px" }}>
        This page swam away. The good news: our guppies are right where you left them.
      </p>
      <Link className="btn" href="/">
        Back to the surface <span>↗</span>
      </Link>
    </div>
  );
}
