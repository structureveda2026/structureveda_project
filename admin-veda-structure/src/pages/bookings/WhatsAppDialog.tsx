import { useEffect, useRef, useState } from "react";
import { Copy, Download, MessageCircle, Send, Share2, X } from "lucide-react";

import { canSendDirectly, sendBookingWhatsapp } from "@/services/bookingWhatsappService";
import type { UnifiedBooking } from "@/services/unifiedBookingAdminService";
import { drawBookingCard } from "./bookingCard";
import { getMessageText, getTemplateValues, whatsappNumber } from "./bookingMessage";

const onPhone = () => /Android|iPhone|iPad/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));

interface Props {
  booking: UnifiedBooking;
  onClose: () => void;
  onSent: () => void;
}

/**
 * Shows the picture and message before they go to the customer.
 * With the WhatsApp API set up on the server, Send delivers both as one message.
 * Until then the admin sends them from WhatsApp itself.
 */
export default function WhatsAppDialog({ booking, onClose, onSent }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState(() => getMessageText(booking));
  const [picture, setPicture] = useState<{ file: File; url: string } | null>(null);
  const [notice, setNotice] = useState("");
  const [direct, setDirect] = useState<boolean | null>(null);
  const [sending, setSending] = useState(false);
  const phone = onPhone();
  const number = whatsappNumber(booking.customerPhone);
  const fileName = `veda-${booking.bookingReference.replace(/[^\w-]/g, "")}.png`;

  useEffect(() => {
    const node = dialog.current;
    if (node && !node.open) node.showModal();
    node?.querySelector("h2")?.focus();
  }, []);

  useEffect(() => {
    let active = true;
    let url = "";
    drawBookingCard(booking)
      .then((blob) => {
        if (!active) return;
        url = URL.createObjectURL(blob);
        setPicture({ file: new File([blob], fileName, { type: "image/png" }), url });
      })
      .catch((reason: Error) => active && setNotice(`${reason.message} You can still send the message.`));
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [booking, fileName]);

  useEffect(() => {
    let active = true;
    canSendDirectly().then((ready) => active && setDirect(ready));
    return () => {
      active = false;
    };
  }, []);

  const send = async () => {
    if (!picture || sending) return;
    setSending(true);
    setNotice("");
    try {
      await sendBookingWhatsapp(booking, picture.file, getTemplateValues(booking));
      onSent();
    } catch (reason) {
      setNotice((reason as Error).message || "The message could not be sent.");
      setSending(false);
    }
  };

  const openChat = () => {
    const query = encodeURIComponent(text);
    // WhatsApp Web on a computer, because a picture can be pasted there; the app on a phone.
    const link = phone ? `https://wa.me/${number}?text=${query}` : `https://web.whatsapp.com/send?phone=${number}&text=${query}`;
    window.open(link, "_blank", "noopener");
  };

  const download = () => {
    if (!picture) return;
    const link = document.createElement("a");
    link.href = picture.url;
    link.download = fileName;
    link.click();
  };

  const copyAndOpen = async () => {
    if (picture) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": picture.file })]);
        setNotice("Image copied. In the WhatsApp chat press Ctrl + V, then Send.");
      } catch {
        download();
        setNotice("The image could not be copied, so it was downloaded. Attach it in the WhatsApp chat.");
      }
    }
    openChat();
  };

  const canShare = phone && picture !== null && Boolean(navigator.canShare?.({ files: [picture.file] }));
  const share = async () => {
    if (!picture) return;
    try {
      await navigator.share({ files: [picture.file], text });
    } catch (reason) {
      if ((reason as Error).name !== "AbortError") setNotice("Sharing did not work. Save the image and attach it in the chat.");
    }
  };

  return (
    <dialog ref={dialog} className="bk-ask bk-wa" aria-labelledby="bk-wa-title" onClose={onClose}>
      <header>
        <h2 id="bk-wa-title" tabIndex={-1}>
          WhatsApp to {booking.customerName || booking.customerPhone}
        </h2>
        <button type="button" className="bk-icon" onClick={() => dialog.current?.close()} aria-label="Close">
          <X size={21} aria-hidden="true" />
        </button>
      </header>

      <div className="bk-wa-grid">
        <div className="bk-wa-picture">
          {picture ? <img src={picture.url} alt="Booking card the customer will receive" /> : <p role="status">{notice ? "No image" : "Making the image"}</p>}
        </div>
        <div className="bk-wa-side">
          <label htmlFor="bk-wa-text">Message</label>
          <textarea id="bk-wa-text" rows={16} value={text} readOnly={direct !== false} onChange={(event) => setText(event.target.value)} />
          {direct === null ? (
            <p role="status">Checking WhatsApp</p>
          ) : direct ? (
            <button type="button" className="bk-button is-main" onClick={send} disabled={!picture || sending}>
              <Send size={18} aria-hidden="true" /> {sending ? "Sending" : "Send image and message"}
            </button>
          ) : canShare ? (
            <>
              <p>Share, choose WhatsApp, then pick the customer. If the number is not saved, save the image and open the chat instead.</p>
              <button type="button" className="bk-button is-main" onClick={share}>
                <Share2 size={18} aria-hidden="true" /> Share image and message
              </button>
              <button type="button" className="bk-button" onClick={openChat}>
                <MessageCircle size={18} aria-hidden="true" /> Open chat with message
              </button>
            </>
          ) : (
            <>
              {!phone && <p>The message is typed for you. When the chat opens, press Ctrl + V to add the image, then Send.</p>}
              <button type="button" className="bk-button is-main" onClick={phone ? openChat : copyAndOpen} disabled={!picture && !notice}>
                {phone ? <MessageCircle size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
                {phone ? "Open chat with message" : "Copy image and open WhatsApp"}
              </button>
            </>
          )}
          <button type="button" className="bk-button" onClick={download} disabled={!picture}>
            <Download size={18} aria-hidden="true" /> Save image
          </button>
          {notice && (
            <p className={`bk-wa-notice${direct ? " is-bad" : ""}`} role={direct ? "alert" : "status"}>
              {notice}
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}