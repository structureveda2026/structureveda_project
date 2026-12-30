import type { ReactNode } from "react";

/**
 * Sidebar icons drawn for this admin: each one shows the thing itself (a kalash for
 * Puja, a havan kund for Yagya, a mala for Japa ...).
 * Lines use the icon colour; parts with className="tint" take the gold fill (sidebar.css).
 */
const MALA_BEADS = Array.from({ length: 11 }, (_, i) => {
  const angle = ((i + 1) * 30 + 90) * (Math.PI / 180);
  return { id: i, x: +(12 + 6.9 * Math.cos(angle)).toFixed(2), y: +(9 + 6.9 * Math.sin(angle)).toFixed(2) };
});

const ICONS = {
  dashboard: (
    <>
      <rect className="tint" x="3" y="3" width="8" height="10" rx="1.6" />
      <rect x="13" y="3" width="8" height="6" rx="1.6" />
      <rect x="3" y="15" width="8" height="6" rx="1.6" />
      <rect className="tint" x="13" y="11" width="8" height="10" rx="1.6" />
    </>
  ),
  /* Calendar with a tick */
  bookings: (
    <>
      <rect x="3" y="4.5" width="18" height="16.5" rx="2.4" />
      <path className="tint" d="M3 9.5V6.9a2.4 2.4 0 0 1 2.4-2.4h13.2A2.4 2.4 0 0 1 21 6.9v2.6Z" />
      <path d="M8 2.5v4M16 2.5v4M8.4 15l2.5 2.5 4.8-4.9" />
    </>
  ),
  /* North Indian kundali chart */
  astroReport: (
    <>
      <path className="tint" d="M12 3l4.5 4.5L12 12 7.5 7.5Z" />
      <path d="M3 3h18v18H3zM3 3l18 18M21 3 3 21M12 3l9 9-9 9-9-9Z" />
    </>
  ),
  /* Rupee coin on a pile of coins */
  payments: (
    <>
      <circle className="tint" cx="12" cy="8.9" r="6.9" />
      <path d="M9.2 5.7h5.6M9.2 8.2h5.6M9.2 5.7h1.6a2.5 2.5 0 0 1 0 5H9.2l4 3" />
      <path d="M4.5 17.2c1.6 1.2 4.3 1.9 7.5 1.9s5.9-.7 7.5-1.9M4.5 20c1.6 1.2 4.3 1.9 7.5 1.9s5.9-.7 7.5-1.9" />
    </>
  ),
  /* Pandit with a turban and tilak */
  astrologers: (
    <>
      <path d="M8.2 7.8V10a3.8 3.8 0 0 0 7.6 0V7.8" />
      <path className="tint" d="M7.2 8.2C6.3 4.7 8.7 2.2 12 2.2s5.7 2.5 4.8 6c-1.5-1-3.1-1.5-4.8-1.5s-3.3.5-4.8 1.5Z" />
      <path d="M12 8.6v1.7M8.2 5.2c2.4-1 5.2-.8 8.2 1" />
      <path d="M4 21.5v-1.2c0-3 2.3-5.1 5.3-5.3L12 18l2.7-3c3 .2 5.3 2.3 5.3 5.3v1.2Z" />
    </>
  ),
  /* Calendar with a lit diya */
  upcomingPuja: (
    <>
      <rect x="3" y="4.5" width="18" height="17" rx="2.4" />
      <path d="M8 2.5v4M16 2.5v4M3 8.6h18" />
      <path className="tint" d="M12 10.3c1.4 1.3 1.8 2.2 1.8 3a1.8 1.8 0 0 1-3.6 0c0-.8.4-1.7 1.8-3Z" />
      <path className="tint" d="M7 16h10c-.4 1.9-2.3 3.1-5 3.1S7.4 17.9 7 16Z" />
    </>
  ),
  /* Kalash: water pot, mango leaves and coconut */
  puja: (
    <>
      <path className="tint" d="M12 1.8c2 1.3 2.9 2.7 2.9 4.2 0 1.6-1 2.7-2.9 2.7S9.1 7.6 9.1 6c0-1.5.9-2.9 2.9-4.2Z" />
      <path d="M9.2 7.7C7 7.3 5.5 6.1 4.7 4.2c2.2-.1 3.7.5 4.5 1.6M14.8 7.7c2.2-.4 3.7-1.6 4.5-3.5-2.2-.1-3.7.5-4.5 1.6" />
      <path className="tint" d="M8.6 9.2c.3 1.2-.1 1.9-1.2 2.6-1.3.9-2 2.1-2 3.5 0 3 2.5 5 6.6 5s6.6-2 6.6-5c0-1.4-.7-2.6-2-3.5-1.1-.7-1.5-1.4-1.2-2.6Z" />
      <path d="M7.4 9.2h9.2M8.3 22.2h7.4M5.7 14.2c1.4 1.1 2.5 1.1 3.2 0 .9 1.1 2.2 1.1 3.1 0 .9 1.1 2.2 1.1 3.1 0 .7 1.1 1.8 1.1 3.2 0" />
    </>
  ),
  /* Havan kund: stepped fire pit with flames */
  yagya: (
    <>
      <path className="tint" d="M12.3 1.8c2.9 2.5 4.4 4.7 4.4 7.1a4.7 4.7 0 0 1-9.4 0c0-1.5.6-2.8 1.9-4.1.2 1 .7 1.7 1.4 2 0-1.8.5-3.4 1.7-5Z" />
      <path d="M2.5 13.6h19v2.6h-19zM5 16.2h14L17.8 19H6.2zM7.5 19h9l-.8 2.8H8.3z" />
    </>
  ),
  /* Japa mala: ring of beads, guru bead and tassel */
  japa: (
    <>
      {MALA_BEADS.map(({ id, x, y }) => (
        <circle key={id} className={id % 2 ? undefined : "tint"} cx={x} cy={y} r="1.55" />
      ))}
      <circle className="tint" cx="12" cy="16.2" r="2" />
      <path d="M12 18.2V22M11.5 18.3l-1.6 3.3M12.5 18.3l1.6 3.3" />
    </>
  ),
  /* Scripture open on a wooden stand */
  path: (
    <>
      <path className="tint" d="M12 5.4C9.7 3.5 6.5 2.9 2.7 3.5v9.7c3.8-.6 7 0 9.3 1.9 2.3-1.9 5.5-2.5 9.3-1.9V3.5c-3.8-.6-7 0-9.3 1.9Z" />
      <path d="M12 5.4v9.7M5.5 6.7c1.5 0 2.8.3 4 .9M5.5 9.9c1.5 0 2.8.3 4 .9M18.5 6.7c-1.5 0-2.8.3-4 .9M18.5 9.9c-1.5 0-2.8.3-4 .9" />
      <path d="M6 15.7l11 6M18 15.7l-11 6" />
    </>
  ),
  /* Ghee poured from a ladle into the fire */
  homa: (
    <>
      <path d="M21.7 2 12.6 5.7" />
      <path className="tint" d="M12.9 4.7c.8 1.9-.2 3.7-2.3 4.5s-4 .3-4.8-1.6Z" />
      <path d="M6.6 10.3v1.3" />
      <path className="tint" d="M12.7 10.6c3.2 2.5 4.8 4.7 4.8 7a4.3 4.3 0 0 1-4.3 4.3h-2.4a4.3 4.3 0 0 1-4.3-4.3c0-1.6.8-3 2.2-4.2.2 1 .7 1.7 1.5 2.1-.1-1.8.7-3.4 2.5-4.9Z" />
      <path d="M3 22h18" />
    </>
  ),
  /* Bowl of laddoos */
  prasad: (
    <>
      <path className="tint" d="M4.5 12.5a3.4 3.4 0 1 1 6.7 0M12.8 12.5a3.4 3.4 0 1 1 6.7 0" />
      <circle className="tint" cx="12" cy="6" r="3.4" />
      <path d="M2.5 12.5h19c0 4.2-3 7.1-6.8 7.4H9.3c-3.8-.3-6.8-3.2-6.8-7.4ZM8.5 22h7" />
      <path d="M11.1 5h.01M13 6.7h.01M7.4 10.8h.01M16.3 10.8h.01" />
    </>
  ),
  /* Temple with shikhara and flag */
  tirtha: (
    <>
      <path className="tint" d="M12 1.5 16.2 3 12 4.5Z" />
      <path d="M12 1.5v5.3" />
      <path className="tint" d="M7.7 13.5c.2-3 1.6-5.2 4.3-6.7 2.7 1.5 4.1 3.7 4.3 6.7Z" />
      <path d="M6.3 13.5h11.4V21H6.3zM2 21h20M3.5 21v-4.7h2.8M20.5 21v-4.7h-2.8M9 10.7h6" />
      <path d="M10 21v-3a2 2 0 0 1 4 0v3" />
    </>
  ),
  /* Aarti lamp with a handle, burning */
  tirthPuja: (
    <>
      <path className="tint" d="M10.5 2c2 1.9 2.8 3.4 2.8 4.8a2.8 2.8 0 0 1-5.6 0c0-1.4.8-2.9 2.8-4.8Z" />
      <path d="M10.5 9.6V12" />
      <path className="tint" d="M2.5 12h16c-.5 3.5-3.6 5.8-8 5.8s-7.5-2.3-8-5.8Z" />
      <path d="M18.2 13.5h1.3a2.1 2.1 0 1 0-1.7-3.3M8.5 17.7 7 21.5h7l-1.5-3.8M5.5 21.5h10" />
    </>
  ),
  /* Palm-leaf manuscript tied with a cord */
  vedas: (
    <>
      <rect className="tint" x="1.8" y="3.8" width="20.4" height="4.8" rx="1.9" />
      <rect x="1.8" y="8.6" width="20.4" height="4.8" rx="1.9" />
      <rect className="tint" x="1.8" y="13.4" width="20.4" height="4.8" rx="1.9" />
      <path d="M12 2v18.2M12 20.2l-2 2M12 20.2l2 2M4.80 6.2h4M15.20 6.2h4M4.80 11h4M15.20 11h4M4.80 15.8h4M15.20 15.8h4" />
    </>
  ),
  /* Om */
  mantra: <path className="solid" d="M10.12 13.22Q10.65 13.86 11.03 14.17Q11.4 14.48 11.89 14.48Q12.34 14.48 12.7 14.2Q13.06 13.93 13.44 13.26L14.04 12.23Q14.82 10.92 15.77 10.34Q16.72 9.75 18.19 9.75Q19.36 9.75 20.21 10.27Q21.06 10.78 21.53 11.77Q22 12.76 22 14.2Q22 15.6 21.52 16.61Q21.04 17.62 20.13 18.17Q19.22 18.72 17.89 18.72Q16.77 18.72 15.92 18.34Q15.07 17.96 14.39 17.32L15.6 15.81Q16.08 16.24 16.6 16.52Q17.11 16.79 17.76 16.79Q18.56 16.79 19.17 16.17Q19.78 15.56 19.78 14.18Q19.78 13.01 19.35 12.33Q18.93 11.66 18.03 11.66Q17.34 11.66 16.86 12.03Q16.38 12.41 15.85 13.31L15.33 14.27Q14.78 15.23 14.06 15.77Q13.35 16.31 12.25 16.31Q11.56 16.31 11 16.08Q10.44 15.85 10 15.43Q9.57 15 9.22 14.43ZM8.44 7.8Q9.8 7.8 10.65 8.26Q11.5 8.72 11.87 9.49Q12.25 10.26 12.25 11.2Q12.25 12.85 11 13.88Q9.75 14.91 6.98 15.14L6.61 13.28Q7.96 13.12 8.71 12.86Q9.45 12.6 9.75 12.19Q10.05 11.79 10.05 11.22Q10.05 10.51 9.6 10.12Q9.16 9.73 8.28 9.73Q7.53 9.73 6.79 9.95Q6.06 10.17 5.35 10.6L4.68 8.74Q5.49 8.28 6.43 8.04Q7.37 7.8 8.44 7.8ZM12.62 17.34Q12.62 18.47 12.1 19.28Q11.59 20.1 10.67 20.53Q9.75 20.97 8.56 20.97Q7.14 20.97 6.01 20.36Q4.89 19.75 3.92 18.33Q2.94 16.91 2 14.45L3.88 13.63Q4.84 16.31 5.88 17.67Q6.91 19.02 8.33 19.02Q9.29 19.02 9.87 18.51Q10.44 18.01 10.44 17.07Q10.44 16.13 9.76 15.42Q9.09 14.71 8.19 14.2L9.34 13.79L10.03 13.7Q10.35 13.95 10.73 14.31Q11.11 14.66 11.33 15L11.89 15.44Q12.25 15.85 12.44 16.33Q12.62 16.82 12.62 17.34ZM14.18 4.2Q14.18 3.7 14.53 3.36Q14.89 3.03 15.39 3.03Q15.9 3.03 16.25 3.36Q16.61 3.7 16.61 4.2Q16.61 4.71 16.25 5.05Q15.9 5.39 15.39 5.39Q14.89 5.39 14.53 5.05Q14.18 4.71 14.18 4.2ZM19.87 4.16Q19.5 6.36 18.34 7.26Q17.18 8.17 15.39 8.17Q13.61 8.17 12.45 7.26Q11.29 6.36 10.92 4.16L12.71 3.63Q12.89 5.26 13.59 5.9Q14.29 6.54 15.39 6.54Q16.5 6.54 17.19 5.9Q17.89 5.26 18.08 3.63Z" />,
  /* Temple bell */
  stotra: (
    <>
      <path d="M12 4.5V2M9.7 2h4.6" />
      <path className="tint" d="M12 4.5c3.4 0 5.2 2.4 5.2 5.7 0 3.6.7 5 2.3 6.8h-15c1.6-1.8 2.3-3.2 2.3-6.8 0-3.3 1.8-5.7 5.2-5.7Z" />
      <path d="M6.8 12.3h10.4M3.5 17h17M12 17v2.2" />
      <circle cx="12" cy="20.7" r="1.4" />
    </>
  ),
  /* Scroll with a quotation */
  sukti: (
    <>
      <path className="tint" d="M6 5.5h12v13H6z" />
      <path d="M4.5 2.5h15a1.5 1.5 0 0 1 0 3h-15a1.5 1.5 0 0 1 0-3ZM4.5 18.5h15a1.5 1.5 0 0 1 0 3h-15a1.5 1.5 0 0 1 0-3Z" />
      <path d="M11 9.3c-1.4.4-2.2 1.4-2.2 2.9v1.9H11v-2.2H8.8M15.4 9.3c-1.4.4-2.2 1.4-2.2 2.9v1.9h2.2v-2.2h-2.2" />
    </>
  ),
  /* Bound scripture with a ribbon: Puranas and any section the admin adds */
  granth: (
    <>
      <path className="tint" d="M5 5a2.5 2.5 0 0 1 2.5-2.5H19v14.5H7.5A2.5 2.5 0 0 0 5 19.5Z" />
      <path d="M19 17v4.5H7.5A2.3 2.3 0 0 1 5 19.3M12 6.3l2.7 3-2.7 3-2.7-3Z" />
      <path d="M13.5 17v3.7l1.3-1 1.2 1V17" />
    </>
  ),
  /* Page being written */
  blog: (
    <>
      <path d="M12 21.5H6a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2h8.5l4 4v3.3M14.5 2.5v4h4M7.5 10h6.5M7.5 13.5h4" />
      <path className="tint" d="m20 11.7 1.9 1.9-7 7-2.7.8.8-2.7Z" />
    </>
  ),
  /* Website window with a wide picture */
  banners: (
    <>
      <path className="tint" d="M2 17.5l5.2-5.5 4 4.2 2.8-2.7 8 6v-1.2a2.2 2.2 0 0 1-2.2 2.2H4.2A2.2 2.2 0 0 1 2 18.3Z" />
      <rect x="2" y="3.5" width="20" height="17" rx="2.2" />
      <path d="M2 7.5h20M4.8 5.5h.01M7 5.5h.01" />
      <circle className="tint" cx="16.7" cy="10.9" r="1.5" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type NavIconName = keyof typeof ICONS;

export default function NavIcon({ name, size = 22 }: { name: NavIconName; size?: number }) {
  return (
    <svg className="sb-icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      {ICONS[name]}
    </svg>
  );
}