import type { UnifiedBooking } from "@/services/unifiedBookingAdminService";
import { cardArt } from "./cardArt";
import { WEBSITE, getBookingMessage } from "./bookingMessage";

const W = 1080;
const H = 1350;
const TEXT = "#2b241d";
const MUTED = "#685c4f";
const HEADING = '"Cormorant Garamond", Georgia, serif';
const BODY = '"Manrope", "Inter", sans-serif';

const loadImage = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });

/** Splits text into lines that fit, ending with "…" when there are too many. */
const wrap = (ctx: CanvasRenderingContext2D, text: string, width: number, max: number) => {
  const lines: string[] = [""];
  for (const word of text.split(/\s+/)) {
    const longer = `${lines[lines.length - 1]} ${word}`.trim();
    if (lines[lines.length - 1] && ctx.measureText(longer).width > width) lines.push(word);
    else lines[lines.length - 1] = longer;
  }
  const kept = lines.slice(0, max);
  if (lines.length > max) kept[max - 1] += "…";
  return kept.map((line) => {
    let fitted = line;
    while (fitted.length > 2 && ctx.measureText(fitted).width > width) fitted = `${fitted.slice(0, -2)}…`;
    return fitted;
  });
};

/** Draws the booking as a 1080 x 1350 picture for WhatsApp. */
export const drawBookingCard = async (booking: UnifiedBooking): Promise<Blob> => {
  const message = getBookingMessage(booking);
  const [art, logo] = await Promise.all([
    loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(cardArt(booking.serviceCategory, !message.quiet))}`),
    loadImage("/veda-logo.png"),
    ...[`700 80px ${HEADING}`, `500 32px ${BODY}`, `600 32px ${BODY}`, `700 32px ${BODY}`].map((font) =>
      document.fonts.load(font).catch(() => []),
    ),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx || !art) throw new Error("This browser cannot make the picture.");
  ctx.drawImage(art, 0, 0, W, H);

  const middle = W / 2;
  /** Writes one line, made smaller when it is too long for the space. */
  const write = (text: string, x: number, y: number, weight: number, size: number, family: string, color: string, room: number) => {
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    let fitted = size;
    do ctx.font = `${weight} ${fitted}px ${family}`;
    while (ctx.measureText(text).width > room && (fitted -= 2) > size * 0.6);
    ctx.fillText(wrap(ctx, text, room, 1)[0], x, y);
  };

  // Name of the business
  ctx.font = `700 52px ${HEADING}`;
  const brand = ctx.measureText("Veda Structure").width;
  const mark = logo ? 62 : 0;
  const start = middle - (brand + (mark && mark + 14)) / 2;
  if (logo) ctx.drawImage(logo, start, 46, mark, mark);
  ctx.textAlign = "left";
  ctx.fillStyle = TEXT;
  ctx.fillText("Veda Structure", start + (mark && mark + 14), 94);

  // What happened, for whom and for which service
  write(message.title, middle, 786, 700, 86, HEADING, TEXT, 860);
  if (booking.customerName) write(`Namaste ${booking.customerName} ji`, middle, 851, 500, 33, BODY, MUTED, 860);
  write(booking.serviceName, middle, 912, 700, 44, BODY, "#9a4a00", 860);

  // The date and time are what the customer looks for, so they come next and are the largest
  const { date, time } = message;
  if (date) {
    const x = time ? 320 : middle;
    write(date.day, x, 1040, 700, 47, BODY, TEXT, time ? 400 : 800);
    write(date.weekday, x, 1084, 500, 32, BODY, MUTED, 400);
  }
  if (time) {
    const x = date ? 760 : middle;
    write(time, x, 1040, 700, 47, BODY, TEXT, date ? 400 : 800);
    write("Time", x, 1084, 500, 32, BODY, MUTED, 400);
    if (date) {
      ctx.fillStyle = "#d9971f";
      ctx.fillRect(middle - 1.5, 1002, 3, 86);
    }
  }

  // Amount and booking ID
  const facts = [
    { label: `Amount, ${message.payment}`, value: message.amount },
    { label: "Booking ID", value: booking.bookingReference },
  ];
  const width = 880 / facts.length;
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "#ead8b8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(100, 1118, 880, 116, 24);
  ctx.fill();
  ctx.stroke();
  facts.forEach(({ label, value }, index) => {
    const x = 100 + width * (index + 0.5);
    write(label, x, 1163, 500, 28, BODY, MUTED, width - 30);
    write(value, x, 1209, 700, 36, BODY, TEXT, width - 30);
  });

  write(WEBSITE, middle, 1281, 700, 32, BODY, "#8a5300", 800);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The picture could not be made."))), "image/png"),
  );
};