/**
 * The painted part of the WhatsApp booking card: a temple arch looking out on a ghat at sunrise,
 * with the thing the customer booked standing in it. Plain SVG, 1080 x 1350. Words are added in bookingCard.ts.
 */
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const r1 = (n: number) => Math.round(n * 10) / 10;
const around = (n: number, radius: number, draw: (x: number, y: number, degrees: number, i: number) => string, from = 0) =>
  range(n)
    .map((i) => {
      const degrees = from + (i * 360) / n;
      const angle = (degrees * Math.PI) / 180;
      return draw(r1(radius * Math.cos(angle)), r1(radius * Math.sin(angle)), degrees, i);
    })
    .join("");
const place = (id: string, x: number, y: number, scale = 1, turn = 0) =>
  `<use href="#${id}" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(turn)}) scale(${scale})"/>`;

const ARCH =
  "M150 700V372A46 46 0 0 1 182 298A54 54 0 0 1 252 226A62 62 0 0 1 356 184C440 176 506 164 540 122C574 164 640 176 724 184A62 62 0 0 1 828 226A54 54 0 0 1 898 298A46 46 0 0 1 930 372V700Z";

const marigold = `<g id="mg">${around(12, 13, (x, y) => `<circle cx="${x}" cy="${y}" r="5.4" fill="#e87a05"/>`)}
  <circle r="13.5" fill="#f28c0c"/>${around(9, 8.4, (x, y) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#fca312"/>`, 15)}
  <circle r="7.5" fill="#fdb737"/>${around(6, 3.8, (x, y) => `<circle cx="${x}" cy="${y}" r="2.7" fill="#ffd478"/>`)}</g>`;

const bell = `<g id="bell"><path d="M0-6V8" stroke="#8a5300" stroke-width="3"/><path d="M-5 8h10c9 3 11 12 12 24 1 8 5 11 8 15h-50c3-4 7-7 8-15 1-12 3-21 12-24Z" fill="url(#brass)"/>
  <path d="M-25 47h50" stroke="#7a4a08" stroke-width="4" stroke-linecap="round"/><circle cy="54" r="6" fill="#8a5300"/></g>`;

const flame = `<g id="flame"><path d="M0 0C-24-4-30-28-17-48-9-61-2-72 0-92 5-72 16-61 21-46 29-25 21-3 0 0Z" fill="url(#fire)"/>
  <path d="M0-3C-12-6-15-19-8-31-4-38-1-44 0-54 3-44 9-37 11-29 14-17 11-5 0-3Z" fill="#fff3c4"/></g>`;

/** A north Indian temple tower; the base line is y = 0. */
const temple = `<g id="temple"><path d="M-62 0V-44H62V0Z"/><path d="M-70-44H70V-54H-70Z"/>
  <path d="M-54-54C-52-120-36-172-14-206H14C36-172 52-120 54-54Z"/><path d="M-20-206h40v-9h-40Z"/><ellipse cy="-221" rx="23" ry="8"/>
  <path d="M-7-228h14l-4-13h-6Z"/><path d="M0-240v-46" stroke="currentColor" stroke-width="3"/><path d="M1-286l32 10-32 11Z"/>
  <path d="M-92 0V-30H-62V0ZM62 0V-30H92V0Z"/><path d="M-92-30C-90-60-84-76-77-88-70-76-64-60-62-30ZM62-30C64-60 70-76 77-88 84-76 90-60 92-30Z"/></g>`;

const defs = `<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a63d0a"/><stop offset=".38" stop-color="#e9770c"/><stop offset=".72" stop-color="#fdb23a"/><stop offset="1" stop-color="#ffe2a0"/></linearGradient>
  <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6a531"/><stop offset="1" stop-color="#b9500b"/></linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c98311"/><stop offset=".35" stop-color="#f6cf74"/><stop offset=".6" stop-color="#c07a0d"/><stop offset="1" stop-color="#eebd57"/></linearGradient>
  <linearGradient id="brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f4f07"/><stop offset=".22" stop-color="#e29a1c"/><stop offset=".4" stop-color="#ffe9a8"/><stop offset=".58" stop-color="#eba527"/><stop offset="1" stop-color="#7d4305"/></linearGradient>
  <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a3c0c"/><stop offset="1" stop-color="#4a1c06"/></linearGradient>
  <linearGradient id="fire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd257"/><stop offset=".6" stop-color="#ff9a1a"/><stop offset="1" stop-color="#e4500a"/></linearGradient>
  <linearGradient id="page" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3dcae"/><stop offset="1" stop-color="#fff8e6"/></linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#fff6d2"/><stop offset=".35" stop-color="#ffe7a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffd26a" stop-opacity="0"/></radialGradient>
  <radialGradient id="bead" cx=".35" cy=".3"><stop offset="0" stop-color="#d98a4e"/><stop offset=".5" stop-color="#97481a"/><stop offset="1" stop-color="#56230a"/></radialGradient>
  <radialGradient id="nut" cx=".4" cy=".3"><stop offset="0" stop-color="#b9793f"/><stop offset="1" stop-color="#64350f"/></radialGradient>
  <clipPath id="arch"><path d="${ARCH}"/></clipPath>
  <filter id="faded"><feColorMatrix type="saturate" values=".22"/></filter>
  ${marigold}${bell}${flame}${temple}</defs>`;

/* ---------- What was booked. Each stands on y = 0, about 300 wide and 330 high ---------- */

const leaf = (turn: number, x: number, dark = false) =>
  `<g transform="translate(${x} -205) rotate(${turn})"><path d="M0 0C-26-26-27-70 0-112 27-70 26-26 0 0Z" fill="${dark ? "#4d6a1e" : "#6f8f2c"}"/><path d="M0-2V-98" stroke="#a9c25a" stroke-width="2.5" fill="none"/></g>`;

const kalash = `<ellipse cy="2" rx="118" ry="13" fill="#2c0f02" opacity=".45"/>
  ${leaf(-66, -34, true)}${leaf(66, 34, true)}${leaf(-36, -20)}${leaf(36, 20)}
  <path d="M0-318C-20-296-52-280-52-240-52-212-28-196 0-196S52-212 52-240C52-280 20-296 0-318Z" fill="url(#nut)"/>
  <path d="M-20-292C-32-270-36-246-32-218M0-306V-206M20-292C32-270 36-246 32-218" stroke="#8a5423" stroke-width="3" fill="none"/>
  <path d="M-62 0h124l-14-22h-96Z" fill="url(#brass)"/>
  <path d="M-52-20C-118-34-138-84-118-122-104-150-66-160-54-172H54C66-160 104-150 118-122 138-84 118-34 52-20Z" fill="url(#brass)"/>
  <path d="M-56-196h112l-8 26h-96Z" fill="url(#brass)"/><rect x="-74" y="-208" width="148" height="15" rx="7.5" fill="url(#brass)"/>
  <path d="M-124-88C-70-66 70-66 124-88" stroke="#a11f12" stroke-width="9" fill="none"/><path d="M-124-88C-70-66 70-66 124-88" stroke="#f8d27a" stroke-width="2" stroke-dasharray="7 7" fill="none"/>
  <path d="M-54-170C-20-160 20-160 54-170" stroke="#7a4305" stroke-width="3" fill="none"/>
  <circle cy="-117" r="13" fill="#b3200f"/>${around(8, 24, (x, y) => `<circle cx="${x}" cy="${r1(y - 117)}" r="3.6" fill="#b3200f"/>`)}
  ${[-3, -2, -1, 0, 1, 2, 3].map((i) => place("mg", i * 25, -166 + (9 - i * i) * 1.7, 0.86)).join("")}`;

const kund = `<ellipse cy="2" rx="172" ry="13" fill="#2c0f02" opacity=".45"/><circle cy="-190" r="190" fill="url(#glow)" opacity=".8"/>
  ${place("flame", -62, -104, 1.55, -9)}${place("flame", 62, -104, 1.55, 9)}${place("flame", 0, -102, 2.45)}
  <g stroke="#5b2a0a" stroke-width="17" stroke-linecap="round"><path d="M-92-112L50-134M92-112L-50-134"/></g>
  <path d="M-150-112H150L136-82H-136Z" fill="#c4561b"/><path d="M-136-82H136L120-50H-120Z" fill="#a34110"/><path d="M-120-50H120L108-20H-108Z" fill="#c4561b"/><path d="M-132-20H132V0H-132Z" fill="#8a3209"/>
  <path d="M-150-112H150" stroke="#ffc766" stroke-width="5"/>
  <g stroke="#7a2c08" stroke-width="2.5"><path d="M-90-112v30M-30-112v30M30-112v30M90-112v30M-62-82v32M0-82v32M62-82v32M-70-50v30M-20-50v30M30-50v30M76-50v30"/></g>
  ${range(9).map((i) => `<circle cx="${-104 + i * 26}" cy="-10" r="4.6" fill="#ffe0a0"/>`).join("")}
  ${[[-70, -300, 4], [48, -322, 5], [86, -268, 4], [-28, -345, 3.5], [112, -330, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff0b8"/>`).join("")}
  ${place("mg", -158, -14, 1)}${place("mg", 158, -14, 1)}`;

const diya = `<ellipse cy="2" rx="160" ry="13" fill="#2c0f02" opacity=".45"/><circle cy="-190" r="185" fill="url(#glow)"/>
  ${place("flame", 0, -112, 2.05)}<path d="M0-108v-18" stroke="#3a1804" stroke-width="6"/>
  <path d="M-60 0H60L40-24H-40Z" fill="url(#brass)"/>
  <path d="M-150-118C-140-52-80-20 0-20S140-52 150-118C100-98-100-98-150-118Z" fill="url(#brass)"/>
  <path d="M-150-118C-100-138 100-138 150-118 100-96-100-96-150-118Z" fill="#7d4305"/><path d="M-118-117C-70-128 70-128 118-117 70-105-70-105-118-117Z" fill="#f7b93d"/>
  <path d="M-126-76C-70-46 70-46 126-76" stroke="#7a4305" stroke-width="3" fill="none"/>
  ${range(9).map((i) => `<circle cx="${-88 + i * 22}" cy="${r1(-43 + (((i - 4) * (i - 4)) * -0.95))}" r="5" fill="#a11f12"/>`).join("")}
  ${[-3, -2, 2, 3].map((i) => place("mg", i * 48, -8, i % 2 ? 1.05 : 0.85)).join("")}`;

const mala = `<ellipse cy="2" rx="130" ry="12" fill="#2c0f02" opacity=".45"/>
  <path d="M-104 0h208l-22-26h-164Z" fill="url(#brass)"/>
  ${around(28, 112, (x, y, _d, i) => (i === 7 ? "" : `<circle cx="${x}" cy="${r1(y * 1.03 - 192)}" r="14" fill="url(#bead)"/>`))}
  <circle cy="-72" r="19" fill="url(#brass)"/><path d="M-9-54h18l5 14h-28Z" fill="#a11f12"/><path d="M-14-40h28l8 30h-44Z" fill="#d23a1c"/><path d="M-10-38l-5 27M-3-38l-2 27M4-38l2 27M10-38l5 27" stroke="#8f1c0c" stroke-width="2.5"/>
  <circle cy="-192" r="72" fill="#fff3d6" opacity=".92"/><circle cy="-192" r="72" fill="none" stroke="url(#gold)" stroke-width="5"/>
  ${around(12, 0, (_x, _y, d) => `<path d="M0-26C-13-38-12-52 0-64 12-52 13-38 0-26Z" transform="translate(0 -192) rotate(${d})" fill="${(d / 30) % 2 ? "#fdc05d" : "#f28c0c"}"/>`)}
  <circle cy="-192" r="25" fill="#b3200f"/><circle cy="-192" r="14" fill="#ffd478"/>
  ${place("mg", -112, -14, 1)}${place("mg", 112, -14, 1)}`;

const book = `<ellipse cy="2" rx="170" ry="13" fill="#2c0f02" opacity=".45"/><circle cy="-190" r="180" fill="url(#glow)" opacity=".75"/>
  <path d="M-112 0L74-108M112 0L-74-108" stroke="#5b2a0a" stroke-width="24" stroke-linecap="round"/><path d="M-112-2L74-110M112-2L-74-110" stroke="#a65a1d" stroke-width="10" stroke-linecap="round"/>
  <circle cy="-66" r="13" fill="url(#brass)"/>
  <path d="M0-96C-50-124-118-128-178-108V-232C-118-250-50-246 0-216 50-246 118-250 178-232V-108C118-128 50-124 0-96Z" fill="#a11f12"/>
  <path d="M0-108C-46-134-110-138-166-120V-240C-110-256-46-252 0-222Z" fill="url(#page)"/><path d="M0-108C46-134 110-138 166-120V-240C110-256 46-252 0-222Z" fill="#fff4d8"/>
  <path d="M0-222V-108" stroke="#c99a50" stroke-width="4"/>
  <g stroke="#8a5300" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75">${[0, 1, 2, 3].map((i) => `<path d="M-142 ${-215 + i * 22}C-104 ${-226 + i * 22}-60 ${-222 + i * 22}-24 ${-204 + i * 22}"/>`).join("")}${[2, 3].map((i) => `<path d="M142 ${-215 + i * 22}C104 ${-226 + i * 22} 60 ${-222 + i * 22} 24 ${-204 + i * 22}"/>`).join("")}</g>
  ${around(8, 0, (_x, _y, d) => `<path d="M0-6C-7-12-6-20 0-26 6-20 7-12 0-6Z" transform="translate(86 -206) rotate(${d})" fill="#e87a05"/>`)}
  <path d="M34-226C40-180 40-140 30-84l12-10 10 14C62-140 58-190 50-234Z" fill="#fca312"/>
  ${place("mg", -146, -14, 1)}${place("mg", 146, -14, 1)}`;

/** The twelve houses with the sun at the centre and planets on the ring. */
const wheel = `<ellipse cy="2" rx="110" ry="12" fill="#2c0f02" opacity=".45"/><path d="M-86 0H86L50-30H-50Z" fill="url(#brass)"/>
  <circle cy="-182" r="156" fill="#3a1505"/><circle cy="-182" r="152" fill="none" stroke="url(#gold)" stroke-width="12"/>
  ${around(36, 133, (x, y, _d, i) => `<circle cx="${x}" cy="${r1(y - 182)}" r="${i % 3 ? 2.2 : 4.4}" fill="#f6cf74"/>`)}
  <circle cy="-182" r="118" fill="#fff3d6"/>
  <g transform="translate(0 -182)">${range(12).map((i) => `<path d="M0 0L${r1(118 * Math.cos((i * Math.PI) / 6))} ${r1(118 * Math.sin((i * Math.PI) / 6))}A118 118 0 0 1 ${r1(118 * Math.cos(((i + 1) * Math.PI) / 6))} ${r1(118 * Math.sin(((i + 1) * Math.PI) / 6))}Z" fill="${i % 2 ? "#fde0a6" : "#fff3d6"}" stroke="#c98311" stroke-width="2"/>`).join("")}
  ${around(12, 92, (x, y, _d, i) => `<circle cx="${x}" cy="${y}" r="${[9, 6, 11, 7][i % 4]}" fill="${["#b3200f", "#8a5300", "#f28c0c", "#5a3d0c"][i % 4]}"/>`, 15)}
  <circle r="62" fill="#3a1505" stroke="#c98311" stroke-width="4"/>
  ${around(16, 0, (_x, _y, d, i) => `<path d="M-6-28L0-${i % 2 ? 45 : 55} 6-28Z" transform="rotate(${d})" fill="#fdb737"/>`)}<circle r="31" fill="#fca312"/><circle r="23" fill="#ffd478"/></g>
  ${place("mg", -100, -14, 1)}${place("mg", 100, -14, 1)}`;

const HEROES: Record<string, string> = {
  PUJA: kalash,
  YAGYA: kund,
  HOMA: kund,
  JAPA: mala,
  PATH: book,
  COMMUNITY_PUJA: diya,
  CONSULTATION: wheel,
};

/* ---------- Setting ---------- */

const strand = (x: number, y: number, flowers: number) =>
  `${range(flowers).map((i) => place("mg", x, y + i * 27, i === flowers - 1 ? 1.12 : 0.92, i * 20)).join("")}${place("bell", x, y + flowers * 27 - 2, 0.8)}`;

const scene = (hero: string, festive: boolean) => `<g clip-path="url(#arch)"${festive ? "" : ' filter="url(#faded)"'}>
  <rect x="140" y="110" width="800" height="600" fill="url(#sky)"/>
  <circle cx="540" cy="430" r="330" fill="url(#glow)"/><circle cx="540" cy="410" r="172" fill="#fff0bd" opacity=".85"/>
  <g fill="none" stroke="#7a2c08" stroke-width="4" stroke-linecap="round"><path d="M330 262q13-13 24 0 11-13 24 0M392 226q10-10 18 0 8-10 18 0M690 246q12-12 22 0 10-12 22 0"/></g>
  <g fill="#cf6f17" color="#cf6f17" stroke="#cf6f17">${place("temple", 330, 560, 0.72)}${place("temple", 756, 560, 0.72)}${place("temple", 420, 560, 0.46)}${place("temple", 668, 560, 0.46)}</g>
  <g fill="#8a350a" color="#8a350a" stroke="#8a350a">${place("temple", 218, 566, 1.06)}${place("temple", 862, 566, 1.06)}</g>
  <path d="M140 560H940V580H140Z" fill="#7a2c08"/><rect x="140" y="578" width="800" height="80" fill="url(#water)"/>
  <g stroke="#ffe2a0" stroke-width="4" stroke-linecap="round" opacity=".75"><path d="M200 598h64M300 612h42M760 596h74M842 616h50M240 632h46M716 624h40M786 640h62"/></g>
  <path d="M140 646H940V710H140Z" fill="url(#stone)"/><path d="M140 647H940" stroke="#f0a03c" stroke-width="4"/>
  <g transform="translate(540 668)">${hero}</g></g>`;

const corner = `<path d="M34 100V74C56 74 74 56 74 34H100" /><path d="M46 112V86C68 82 82 68 86 46H112" stroke-width="2"/><circle cx="52" cy="52" r="6" fill="#d9971f" stroke="none"/>`;

const lotus = (x: number, y: number, scale: number) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="#e08b12"><path d="M0 6C-13-6-11-24 0-38 11-24 13-6 0 6Z"/><path d="M-6 7C-24 2-30-12-27-28-15-23-7-10-6 7ZM6 7C24 2 30-12 27-28 15-23 7-10 6 7Z" opacity=".85"/><path d="M-11 9C-29 11-43 2-48-12-33-14-18-6-11 9ZM11 9C29 11 43 2 48-12 33-14 18-6 11 9Z" opacity=".65"/></g>`;

export const cardArt = (serviceCategory: string, festive: boolean) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">${defs}
  <rect width="1080" height="1350" fill="#fff8eb"/>
  ${scene(HEROES[serviceCategory] ?? diya, festive)}
  <path d="${ARCH}" fill="none" stroke="#fff8eb" stroke-width="22"/><path d="${ARCH}" fill="none" stroke="url(#gold)" stroke-width="9"/>
  ${festive ? strand(196, 306, 7) + strand(884, 306, 7) + strand(262, 232, 4) + strand(818, 232, 4) : ""}
  <rect x="126" y="696" width="828" height="16" rx="8" fill="url(#gold)"/>
  <g fill="none" stroke="#d9971f" stroke-width="4">
    <path d="M100 34H980M100 1316H980M34 100V1250M1046 100V1250"/><path d="M112 46H968M112 1304H968M46 112V1238M1034 112V1238" stroke-width="2"/>
    ${corner}<g transform="translate(1080 0) scale(-1 1)">${corner}</g><g transform="translate(0 1350) scale(1 -1)">${corner}</g><g transform="translate(1080 1350) scale(-1 -1)">${corner}</g></g>
  ${lotus(540, 960, 0.62)}<path d="M300 955H486M594 955H780" stroke="#d9971f" stroke-width="3"/>
</svg>`;