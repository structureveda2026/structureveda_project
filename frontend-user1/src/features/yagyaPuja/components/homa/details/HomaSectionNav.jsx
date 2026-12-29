import { Link } from "react-router-dom";

export default function HomaSectionNav({ hasPrasad, hasFaqs }) {
  return (
    <nav
      aria-label="Ceremony information"
      className="relative flex flex-wrap justify-center gap-x-6 [&_a:hover]:underline underline-offset-4 gap-y-2 border-b border-veda-border bg-white px-4 py-4 text-sm font-semibold text-veda-warning"
    >
      <a href="#homa-about">About the ceremony</a>
      <a href="#homa-materials">Samagri</a>
      <a href="#homa-process">How it works</a>
      {hasPrasad && <a href="#consecrated-prasad">Prasad</a>}
      {hasFaqs && <a href="#ceremony-faqs">FAQs</a>}
      <Link to="/yagya-puja/homa/all-services">All Homas</Link>
    </nav>
  );
}
