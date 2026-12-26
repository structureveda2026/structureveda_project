import { Download, Globe, Mail, Phone } from "lucide-react";

import { contactLinks } from "../utils/reportModel";

/** The astrologer's details (the PDF's footer) as a closing card. */
const ReportClosing = ({ content, onDownload }) => {
  const { brand, closing } = content;
  const links = contactLinks(brand);

  return (
    <footer className="arv-closing" aria-label="About the astrologer">
      <div className="arv-night">
        <span className="arv-eyebrow">{closing.title || brand.name}</span>
        <h2 className="ar-heading">{brand.astrologerName}</h2>
        {closing.message && <p className="arv-closing-msg">{closing.message}</p>}

        {brand.services.length > 0 && (
          <ul className="arv-services">
            {brand.services.map((service) => (
              <li key={service}>{service}</li>
            ))}
          </ul>
        )}

        <div className="arv-contacts">
          {links.tel && (
            <a href={links.tel}>
              <Phone size={16} aria-hidden="true" />
              {brand.phone}
            </a>
          )}
          {links.mail && (
            <a href={links.mail}>
              <Mail size={16} aria-hidden="true" />
              {brand.email}
            </a>
          )}
          {links.web && (
            <a href={links.web} target="_blank" rel="noopener noreferrer">
              <Globe size={16} aria-hidden="true" />
              {brand.website}
            </a>
          )}
        </div>

        <button type="button" className="arv-btn arv-btn-gold arv-no-print" onClick={onDownload}>
          <Download size={17} aria-hidden="true" />
          Download this report as PDF
        </button>

        {closing.disclaimer && <p className="arv-disclaimer">{closing.disclaimer}</p>}
      </div>
    </footer>
  );
};

export default ReportClosing;