function Rosette({ count = 16 }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth=".85">
      {[67, 61, 48, 45].map((r) => (
        <circle key={r} cx="80" cy="80" r={r} />
      ))}
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`rotate(${(360 * i) / count} 80 80)`}>
          <path d="M80 32Q62 24 80 5Q98 24 80 32ZM80 29Q73 22 80 12Q87 22 80 29Z" />
          <circle cx="80" cy="23" r="1.6" fill="currentColor" />
          <path d="M80 35Q73 32 71 22Q67 17 66 13" />
        </g>
      ))}
    </g>
  );
}

export function PurposeCorners() {
  return (
    <>
      {["right-0 top-0", "bottom-0 left-0 rotate-180"].map((position) => (
        <svg
          key={position}
          viewBox="0 80 80 80"
          fill="none"
          aria-hidden="true"
          className={`pointer-events-none absolute size-28 overflow-hidden text-[#C98B2B] opacity-[.14] sm:size-40 ${position}`}
        >
          <Rosette />
          <g transform="translate(32 32) scale(.6)">
            <Rosette count={12} />
          </g>
        </svg>
      ))}
    </>
  );
}

function Lotus() {
  return (
    <g stroke="#A54542" strokeWidth="1.35">
      <path
        d="M80 105Q49 117 36 97Q61 91 80 105Q99 91 124 97Q111 117 80 105"
        fill="#82A373"
        stroke="#4D7549"
      />
      <path
        d="M80 106Q44 107 38 78Q66 79 80 106Q94 79 122 78Q116 107 80 106"
        fill="#E67B76"
      />
      <path
        d="M80 106Q49 96 53 61Q76 72 80 106Q84 72 107 61Q111 96 80 106"
        fill="#FFB7AC"
      />
      <path d="M80 106Q50 81 80 49Q110 81 80 106Z" fill="#F58E89" />
      <path
        d="M80 105Q69 86 80 65Q91 86 80 105M80 105Q62 96 59 80Q76 89 80 105Q84 89 101 80Q98 96 80 105"
        fill="#FFE6CE"
      />
    </g>
  );
}
function Diya() {
  return (
    <g>
      <path d="M80 79C62 71 79 56 81 44C84 56 100 69 80 79Z" fill="#FF9417" />
      <path d="M80 77Q72 73 81 60Q88 71 80 77" fill="#FFF3B1" stroke="none" />
      <path d="M49 78Q78 69 111 78Q102 99 80 99Q58 99 49 78Z" fill="#DE733C" />
      <path d="M49 78Q80 89 111 78M67 93H93" stroke="#FFD67E" strokeWidth="3" />
      <path d="M48 77Q80 89 112 77" />
    </g>
  );
}
function Peace() {
  return (
    <>
      <circle cx="80" cy="69" r="28" fill="#FFE1A0" stroke="#DF9B35" />
      <path
        d="M80 36V28M59 44L53 36M101 44L107 36M43 57L36 53M117 57L124 53"
        stroke="#D59436"
      />
      <Lotus />
      <path d="M50 114H70M90 114H110M68 120H92" stroke="#709992" />
    </>
  );
}
function Worship() {
  return (
    <>
      <path
        d="M80 93C10 55 56 16 80 47C104 16 150 55 80 93Z"
        fill="#FFE5DC"
        stroke="#CC6554"
        strokeWidth="2"
      />
      <g transform="translate(0 16)">
        <Lotus />
      </g>
      <Diya />
    </>
  );
}
function Sankalp() {
  return (
    <>
      <g transform="rotate(-8 72 76)">
        <path d="M48 47H101V104H48Z" fill="#FFF0C9" />
        <path d="M48 54V98M95 54V98" stroke="#DAA14E" />
        {[42, 97].map((y) => (
          <rect
            key={y}
            x="41"
            y={y}
            width="65"
            height="10"
            rx="5"
            fill="#F3BD62"
          />
        ))}
        <path d="M58 63H89M58 70H84M58 77H90M58 84H75" stroke="#A86831" />
      </g>
      <path
        d="M103 82Q83 81 79 67Q96 66 103 82Q111 66 128 67Q124 81 103 82"
        fill="#79A261"
        stroke="#567642"
      />
      <path d="M103 54Q120 70 105 82H101Q86 70 103 54Z" fill="#AA633C" />
      <path
        d="M89 80H117L114 87C135 105 112 117 103 117S71 105 92 87Z"
        fill="#F5BC57"
      />
      <path
        d="M91 86H115M85 96Q103 102 121 96M87 106Q103 113 119 106"
        stroke="#BF6025"
      />
      <path d="M103 91L108 99 103 107 98 99Z" fill="#D7542C" />
    </>
  );
}
function Festival() {
  return (
    <>
      <rect x="41" y="48" width="70" height="57" rx="7" fill="#FFFDF1" />
      <path d="M41 65V54Q41 48 48 48H104Q111 48 111 54V65Z" fill="#E47B43" />
      <path d="M56 42V55M96 42V55" strokeWidth="4" />
      <path
        d="M54 74V96M66 74V96M78 74V96M48 80H86M48 90H86"
        stroke="#DEB371"
        strokeWidth="1"
      />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g
          key={i}
          transform={`translate(${44 + i * 11} ${58 + 11 * Math.sin((Math.PI * i) / 6)})`}
        >
          <circle
            r="5.5"
            fill="#FCA312"
            stroke="#CA661B"
            strokeDasharray="2 1"
          />
          <circle r="2" fill="#D35020" stroke="none" />
        </g>
      ))}
      <g transform="translate(38 31) scale(.82)">
        <Diya />
      </g>
    </>
  );
}
function Scripture() {
  return (
    <>
      <path
        d="M38 56Q60 51 80 65Q100 51 122 56V101Q98 96 80 110Q62 96 38 101Z"
        fill="#C07039"
      />
      <path
        d="M41 50Q61 47 80 59Q99 47 119 50V94Q97 91 80 104Q63 91 41 94ZM80 59V104"
        fill="#FFF3CF"
      />
      {[0, 8, 16, 24].map((y) => (
        <path
          key={y}
          transform={`translate(0 ${y})`}
          d="M48 61Q60 60 73 67M87 67Q100 60 112 61"
          stroke="#B88243"
        />
      ))}
      {Array.from({ length: 21 }, (_, i) => {
        const a = i * 0.28 - 1.4;
        return (
          <circle
            key={i}
            cx={99 + 23 * Math.cos(a)}
            cy={95 + 18 * Math.sin(a)}
            r="3.1"
            fill="#AF592D"
            stroke="#713619"
            strokeWidth="1"
          />
        );
      })}
      <path d="M108 111L107 124L119 120L112 110Z" fill="#E86F2C" />
    </>
  );
}
const illustrations = [Peace, Worship, Sankalp, Festival, Scripture];

export default function PurposeArt({ index }) {
  const Illustration = illustrations[index] || Lotus;
  return (
    <svg
      viewBox="0 0 160 160"
      aria-hidden="true"
      className="mx-auto size-[138px] text-[#D4A358] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105 sm:size-[152px]"
    >
      <circle cx="80" cy="80" r="67" fill="#FFF8E8" />
      <g opacity=".68">
        <Rosette />
      </g>
      <circle cx="80" cy="80" r="48" fill="#FFF7E4" stroke="#DFB76D" />
      <g
        fill="none"
        stroke="#894817"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Illustration />
      </g>
    </svg>
  );
}
