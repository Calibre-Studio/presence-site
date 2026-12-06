"use client";

import { useState, useEffect } from "react";

// Seamless dual-track marquee. The band has a FIXED, responsive height and
// vertically centers + clips its content. Each logo reserves its exact box via
// `aspectRatio` so the track width never shifts as images load (no speed jumps).
// On phones the set is thinned to 12 so the animated layer stays
// small enough that mobile Safari won't drop it mid-scroll.
const STYLE = `
  .ls-band {
    --lh: 24px;
    --row: calc(var(--lh) * 1.6);
    --gap: 36px;
    position: relative; width: 100%; height: var(--row);
    overflow: hidden; display: flex; align-items: center;
  }
  @media (max-width: 640px) {
    .ls-band { --lh: 19px; --gap: 26px; }
  }
  @keyframes ls-scroll { from { transform: translate3d(0,0,0); } to { transform: translate3d(-50%,0,0); } }
  .ls-inner { display: flex; width: max-content; animation: ls-scroll 64s linear infinite; }
  .ls-band--mobile .ls-inner { animation-duration: 30s; }
  .ls-track { display: flex; align-items: center; gap: var(--gap); padding-right: var(--gap); flex-shrink: 0; }
  .ls-cell { display: inline-flex; align-items: center; flex: 0 0 auto; }
  .ls-logo {
    width: auto; max-width: none; display: block; object-fit: contain;
    filter: brightness(0);
    opacity: 0.55; transition: opacity 240ms ease; user-select: none;
  }
  .ls-band:hover .ls-inner { animation-play-state: paused; }
  .ls-logo:hover { opacity: 1; }
  @media (prefers-reduced-motion: reduce) { .ls-inner { animation: none; } }
`;

export default function LogoScroller({ logos }) {
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const apply = () => setMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const shown = mobile ? sample(logos, 12) : logos;

  const renderLogo = (logo, i) => (
    <span key={i} className="ls-cell">
      <img
        src={logo.s}
        alt={logo.n || ""}
        draggable={false}
        decoding="async"
        className="ls-logo"
        style={{
          height: `calc(var(--lh) * ${typeof logo.scale === "number" ? logo.scale : 1})`,
          aspectRatio: typeof logo.ar === "number" ? String(logo.ar) : undefined,
          transform: typeof logo.dy === "number" ? `translateY(${logo.dy}px)` : undefined,
        }}
      />
    </span>
  );

  return (
    <div className={mobile ? "ls-band ls-band--mobile" : "ls-band"}>
      <style>{STYLE}</style>
      <div className="ls-inner">
        <div className="ls-track">{shown.map(renderLogo)}</div>
        <div className="ls-track" aria-hidden="true">{shown.map((l, i) => renderLogo(l, i + shown.length))}</div>
      </div>
    </div>
  );
}

function sample(arr, n) {
  if (arr.length <= n) return arr;
  const step = arr.length / n;
  return Array.from({ length: n }, (_, i) => arr[Math.floor(i * step)]);
}
