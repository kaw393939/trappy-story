export function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Trappy">
      <svg
        aria-hidden="true"
        viewBox="0 0 60 54"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 21C3 6 23 2 26 16q4-1.3 8 0C38 2 57 7 51 21c6 4 7 9 6 13-2 8-13 13-27 13S6 42 3 34q-2-7 6-13z" />
        <path d="M14 32q16 11 32 0" />
        <path d="M18 16v3m24-3v3" strokeWidth="4.8" />
        <path
          d="M28 10l-1-4m6 4 2-6m2 8 5-4"
          stroke="var(--gold)"
          strokeWidth="2.7"
          transform="translate(-2 -1) scale(.98 .90)"
        />
      </svg>
      Trappy
    </a>
  )
}

export function Flourish() {
  return (
    <svg className="flourish" viewBox="0 0 40 41" aria-hidden="true">
      <path
        d="M5 26Q2 10 14 2q5 17-9 24M12 29Q21 9 37 14Q32 27 12 29M13 35q15-6 22 3-10 5-22-3"
        fill="currentColor"
      />
    </svg>
  )
}

export function Trail() {
  return (
    <svg viewBox="0 0 171 116" className="trail" aria-hidden="true" fill="none">
      <path
        d="M42 87C52 82 82 69 69 53C55 37 28 87 84 83C118 81 126 63 133 44"
        stroke="currentColor"
        strokeDasharray="4 7"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <g transform="translate(137 30) rotate(28)" fill="currentColor">
        <ellipse cy="5" rx="2.4" ry="16" />
        <circle cy="-10" r="3.6" />
        <path d="M-4 -6C-12 -18 -27 -28 -31 -21S-18 -8 -4 -6M4 -6C14 -19 28 -28 31 -21S18 -8 4 -6M-4 -2C-15 -8 -30 -8 -27 -1S-14 2 -4 -2M4 -2C15 -8 30 -8 27 -1S14 2 4 -2" />
      </g>
    </svg>
  )
}

export function PaperEdge() {
  return (
    <svg
      className="paper-edge"
      aria-hidden="true"
      width="100%"
      viewBox="0 0 1440 54"
      preserveAspectRatio="none"
    >
      <defs>
        <filter id="fibers" x="-10%" y="-55%" width="120%" height="210%" colorInterpolationFilters="sRGB">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".078 .4"
            numOctaves="4"
            seed="13"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="13"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
      <path
        fill="currentColor"
        filter="url(#fibers)"
        d="M-15 24 L58 28 96 23 135 26 161 30 205 28 235 32 298 27 380 25 425 18 490 22 538 21 598 29 649 25 718 30 806 25 842 19 877 20 910 15 975 24 1022 21 1054 25 1126 23 1182 29 1230 28 1323 17 1364 19 1420 14 1456 20V85H-15Z"
      />
    </svg>
  )
}
