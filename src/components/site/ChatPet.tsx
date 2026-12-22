export default function ChatPet() {
  return (
    <svg viewBox="-10 0 130 112" aria-hidden="true" className="h-[5.25rem] w-[6.09rem] drop-shadow-lg">
      <defs>
        <radialGradient id="pet-fur" cx="0.4" cy="0.2" r="0.9">
          <stop offset="0" stopColor="#c4b5fd" />
          <stop offset="0.55" stopColor="#9b7bf7" />
          <stop offset="1" stopColor="#6d4be0" />
        </radialGradient>
        <radialGradient id="pet-eye" cx="0.5" cy="0.8" r="0.8">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="0.5" stopColor="#1e3a9e" />
          <stop offset="1" stopColor="#120c33" />
        </radialGradient>
      </defs>

      <g className="pet-tail" fill="none" strokeLinecap="round">
        <path d="M80 100C104 102 110 84 102 70" stroke="#7c5cec" strokeWidth="11" />
        <path d="M103.5 75C103.5 73 103 71.5 102 70" stroke="#ede9fe" strokeWidth="11" />
      </g>

      <path d="M60 60C38 60 31 84 33 98C34 107 44 109 60 109S86 107 87 98C89 84 82 60 60 60Z" fill="url(#pet-fur)" />
      <ellipse cx="60" cy="91" rx="14" ry="16" fill="#ede9fe" />
      <ellipse cx="48" cy="105" rx="10" ry="6" fill="#f5f3ff" />
      <ellipse cx="72" cy="105" rx="10" ry="6" fill="#f5f3ff" />

      <g strokeLinejoin="round" strokeWidth="6">
        <path d="M28 36L27 11L49 23Z" fill="#9b7bf7" stroke="#9b7bf7" />
        <path d="M92 36L93 11L71 23Z" fill="#8b69f0" stroke="#8b69f0" />
      </g>
      <path d="M32 29L31.5 17L42 23Z" fill="#fbb6d3" stroke="#fbb6d3" strokeWidth="3" strokeLinejoin="round" />
      <path d="M88 29L88.5 17L78 23Z" fill="#fbb6d3" stroke="#fbb6d3" strokeWidth="3" strokeLinejoin="round" />

      <ellipse cx="60" cy="46" rx="39" ry="31" fill="url(#pet-fur)" />
      <g stroke="#6d4be0" strokeWidth="3.5" strokeLinecap="round">
        <path d="M60 19V27M51 21L52.5 27M69 21L67.5 27" />
      </g>
      <ellipse cx="60" cy="60" rx="15" ry="10.5" fill="#f5f3ff" />

      <g className="pet-eyes">
        <ellipse cx="42" cy="47" rx="8" ry="9.5" fill="url(#pet-eye)" />
        <ellipse cx="78" cy="47" rx="8" ry="9.5" fill="url(#pet-eye)" />
        <g fill="#fff">
          <circle cx="45" cy="43" r="3" />
          <circle cx="81" cy="43" r="3" />
          <circle cx="39.5" cy="51" r="1.5" />
          <circle cx="75.5" cy="51" r="1.5" />
        </g>
      </g>
      <ellipse cx="31" cy="58" rx="5" ry="3" fill="#f9a8d4" opacity="0.75" />
      <ellipse cx="89" cy="58" rx="5" ry="3" fill="#f9a8d4" opacity="0.75" />
      <path d="M57 55.500H63L60 58.500Z" fill="#ec4899" stroke="#ec4899" strokeWidth="2" strokeLinejoin="round" />
      <path d="M53.5 61C55 65 60 64.5 60 60.500C60 64.5 65 65 66.5 61" fill="none" stroke="#4c2fb0" strokeWidth="2" strokeLinecap="round" />

      <g className="pet-wave">
        <path d="M41 88C30 88 19 80 12 68" fill="none" stroke="#8b69f0" strokeWidth="12" strokeLinecap="round" />
        <circle cx="10" cy="64" r="9.5" fill="#f5f3ff" />
        <g className="pet-pads" fill="#f9a8d4">
          <ellipse cx="11" cy="66.5" rx="3.6" ry="3" />
          <circle cx="4.8" cy="62.5" r="1.7" />
          <circle cx="9" cy="59" r="1.7" />
          <circle cx="14" cy="60" r="1.7" />
        </g>
      </g>
    </svg>
  );
}
