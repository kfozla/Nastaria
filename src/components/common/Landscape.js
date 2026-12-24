export default function Landscape({ scene }) {
  const calendar = scene === "calendar";

  return (
    <svg
      viewBox="0 0 350 145"
      preserveAspectRatio="xMaxYMax meet"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none banner-art absolute bottom-0 right-0 h-full text-teal-100/75"
    >
      <circle cx={calendar ? 237 : 256} cy="47" r="30" fill="#ffe1a3" />
      <path
        d="M0 125Q65 75 124 87T236 68Q300 30 350 56V145H0Z"
        fill="#76d5cc"
        opacity=".18"
      />
      <g
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 122H333M68 129h114m10 0h64m-113 7h72m66-7h39M90 43q9-1 13 7 5-8 14-7m-39-9q6 0 9 4 3-4 8-4" />
        {scene === "finance" ? (
          <>
            <path d="M35 122 85 86l44 36m113 0 51-41 43 41" />
            <g fill="#1c4961">
              {[28, 47, 38, 66, 82].map((h, i) => (
                <rect
                  key={i}
                  x={105 + i * 30}
                  y={122 - h}
                  width="20"
                  height={h}
                  rx="3"
                />
              ))}
            </g>
            <path
              d="m86 83 58-27 29 8 61-43m-15 1 15-1-3 15"
              stroke="#8befdf"
              strokeWidth="2.8"
            />
          </>
        ) : scene === "region" ? (
          <>
            <path d="m25 121 61-47 64 47m-26-20 60-45 74 65 37-31 31 31" />
            <path
              d="m98 119 28-54 50 9 40-10 38 55-46-7-56 10Z"
              fill="#1b4460"
            />
            <path
              d="m176 74-24 48m64-58-8 48m-77-11q-7-13 9-13h53"
              strokeDasharray="4 4"
            />
            <path
              d="M188 94s-24-24-24-41a24 24 0 1 1 48 0c0 17-24 41-24 41Z"
              fill="#1b4460"
              strokeWidth="2"
            />
            <circle cx="188" cy="52" r="9" fill="#86e4d2" />
          </>
        ) : scene === "people" ? (
          <>
            <path d="M36 122v-18l42-27 38 24m128 4 40-27 39 27v17" />
            {[126, 229, 178].map((x, i) => (
              <g
                key={x}
                transform={
                  "translate(" + x + " 122) scale(" + (i === 2 ? 1 : 0.78) + ")"
                }
                fill="#1b425f"
              >
                <path d="M-42 0a42 40 0 0 1 84 0Z" />
                <circle cy="-67" r="21" />
                <path d="M-12-18h24" stroke="#81dfcf" strokeWidth="3" />
              </g>
            ))}
          </>
        ) : scene === "messages" ? (
          <>
            <path d="M43 122 86 90l47 32m84 0 60-49 52 48" />
            <rect
              x="157"
              y="29"
              width="108"
              height="65"
              rx="17"
              fill="#18556a"
            />
            <path
              d="M106 55h91q13 0 13 13v25q0 14-14 14h-60l-22 12v-12h-8q-14 0-14-14V69q0-14 14-14Z"
              fill="#1a3c58"
            />
            <path
              d="M181 44h60m-15 16h15M115 75h67m-67 14h45"
              stroke="#89e6d5"
              strokeWidth="3"
            />
          </>
        ) : scene === "settings" ? (
          <>
            <path d="M24 121 76 78l49 43m115 0 45-36 45 36" />
            <rect
              x="111"
              y="30"
              width="134"
              height="92"
              rx="12"
              fill="#1b445e"
            />
            {[145, 208, 168].map((x, i) => (
              <g key={x}>
                <path d={"M126 " + (54 + i * 22) + "h104"} />
                <circle
                  cx={x}
                  cy={54 + i * 22}
                  r="7"
                  fill="#85e4d2"
                  stroke="#1b445e"
                />
              </g>
            ))}
          </>
        ) : calendar ? (
          <>
            <path d="M32 116 92 74l47 29 22-16 64 30 52-29 48 29" />
            <rect
              x="127"
              y="36"
              width="124"
              height="86"
              rx="10"
              fill="#204963"
            />
            <path d="M127 57h124M153 28v16m72-16v16" strokeWidth="2.4" />
            <rect
              x="162"
              y="80"
              width="54"
              height="15"
              rx="7"
              fill="#70decb"
              stroke="none"
            />
            {[70, 87, 104].map((y) =>
              [146, 168, 190, 212, 234].map((x) => (
                <circle
                  key={x + "-" + y}
                  cx={x}
                  cy={y}
                  r={2}
                  fill={
                    y === 87 && x > 146 && x < 234 ? "#173b55" : "currentColor"
                  }
                  stroke="none"
                />
              )),
            )}
          </>
        ) : (
          <>
            <path d="M48 122V81h114v41M38 81h133M59 121V91h76v30M85 91v30m25-30v30M162 122V51h102v71M152 51h123l-14-8h-90ZM177 62h71v20h-71ZM201 62v20m23-20v20M177 122V94h71v28m-46-28v28m22-28v28" />
            <path d="M295 122V78m0 14q-24-5 0-39 24 34 0 39ZM30 121v-18m0 8q-15-3 0-24 15 21 0 24Z" />
          </>
        )}
      </g>
    </svg>
  );
}
