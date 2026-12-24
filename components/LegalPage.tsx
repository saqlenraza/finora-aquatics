import type { ReactNode } from "react";

/* Shared layout for legal/policy pages. */
export default function LegalPage({
  eyebrow, titleEm, titleRest, children,
}: {
  eyebrow: string;
  titleRest: string;
  titleEm: string;
  children: ReactNode;
}) {
  return (
    <div className="page wrap">
      <div className="page-head">
        <div className="eyebrow"><span className="dot" />{eyebrow}</div>
        <h1>{titleRest} <em>{titleEm}</em></h1>
      </div>
      <div className="content-page">{children}</div>
    </div>
  );
}
