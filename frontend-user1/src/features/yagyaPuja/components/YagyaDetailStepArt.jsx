// Decorative line artwork only. Labels and the order come from the ceremony.
export default function StepArt({ title }) {
  const fire =
    !/blessing|completion|purnahuti/i.test(title) &&
    /agni|homa|havan|ahuti|fire/i.test(title);
  const mantra = /mantra|chant|japa|recitation/i.test(title);
  const vow = /sankalp|sthapana|invocation/i.test(title);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 112"
      className="h-28 w-full"
      fill="none"
      stroke="#99511C"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <circle cx="100" cy="56" r="46" fill="#FFF9EB" stroke="#EAC580" />
      <circle cx="100" cy="56" r="40" strokeDasharray="1 5" stroke="#EAC580" />
      {[0, 1].map((i) => (
        <g
          key={i}
          transform={i ? "translate(200 0) scale(-1 1)" : ""}
          stroke="#C68324"
        >
          <path
            d="M51 58H18M34 52l5 6-5 6-5-6zM48 43l-3-8-3 8-6 2 6 2 3 8 3-8 6-2z"
            fill="#FFD781"
          />
        </g>
      ))}
      {fire ? (
        <g>
          <path d="M73 67h54l-6 12H79z" fill="#D98443" />
          <path d="M82 79h36l-4 6H86zM72 62h56v6H72z" fill="#FBC46B" />
          <path
            d="M100 68C81 68 83 49 87 42Q88 52 94 51Q91 42 102 24Q102 37 111 43Q118 49 114 60Q111 68 100 68Z"
            fill="#FCA312"
          />
          <path
            d="M100 66Q90 63 101 46Q113 63 100 66"
            fill="#FFF4BA"
            stroke="#E6791A"
          />
          <path d="M86 73h28M77 45l-5-4M123 45l5-4M112 32l3-6" />
        </g>
      ) : mantra ? (
        <g>
          <path
            d="M68 42Q83 35 100 45Q117 35 132 42V77Q115 71 100 82Q85 71 68 77Z"
            fill="#E5A647"
          />
          <path
            d="M70 37Q84 30 100 41Q116 30 130 37V71Q116 66 100 76Q84 66 70 71ZM100 41V76"
            fill="#FFF6D6"
          />
          {[0, 7, 14].map((y) => (
            <path
              key={y}
              transform={`translate(0 ${y})`}
              d="M77 45Q85 43 94 48M106 48Q115 43 123 45"
              stroke="#C78935"
            />
          ))}
          <path d="M99 76l-6 11 5-2 3 3 2-13" fill="#CA6228" />
        </g>
      ) : vow ? (
        <g>
          <path
            d="M99 51Q78 51 74 32Q89 32 99 51M101 51Q122 51 126 32Q111 32 101 51"
            fill="#96A858"
            stroke="#687736"
          />
          <path d="M100 22Q119 37 102 52H98Q81 37 100 22Z" fill="#B7753C" />
          <path
            d="M84 47H116Q110 53 116 57C135 79 109 86 100 86S65 79 84 57Q90 53 84 47Z"
            fill="#F4C065"
          />
          <path d="M85 54H115M79 62Q100 68 121 62M80 76Q100 83 120 76" />
          <path d="M100 60L106 69L100 76L94 69Z" fill="#CE5725" />
        </g>
      ) : (
        <g fill="#F5C476">
          <path d="M100 81Q74 83 65 55Q86 55 100 81Q114 55 135 55Q126 83 100 81Z" />
          <path d="M100 81Q74 65 78 40Q99 50 100 81Q101 50 122 40Q126 65 100 81Z" />
          <path d="M100 81Q78 57 100 28Q122 57 100 81Z" fill="#FFE9AB" />
        </g>
      )}
    </svg>
  );
}
