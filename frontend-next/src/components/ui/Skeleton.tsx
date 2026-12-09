import type { CSSProperties } from "react";

/** Linhas cinzas animadas exibidas enquanto o conteúdo carrega. */
export function SkeletonLines({ widths, height }: { widths: (string | number)[]; height?: CSSProperties["height"] }) {
  return (
    <>
      {widths.map((width, i) => (
        <span key={i} className="skeleton skeleton-line" style={{ width, height }} />
      ))}
    </>
  );
}

export function SkeletonBlock({ height }: { height: CSSProperties["height"] }) {
  return <span className="skeleton" style={{ height }} />;
}
