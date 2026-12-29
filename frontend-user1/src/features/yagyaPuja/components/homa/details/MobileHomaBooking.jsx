import { ArrowRight } from "lucide-react";

export default function MobileHomaBooking({ price, onBook }) {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-veda-border bg-veda-surface/95 backdrop-blur-md px-4 py-3 shadow-lg">
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="block text-[10px] uppercase tracking-wider font-bold text-veda-muted">
            Starting Dakshina
          </span>
          <span className="font-serif text-[19px] font-bold text-veda-warning">
            {price}
          </span>
        </div>
        <button
          type="button"
          onClick={onBook}
          className="flex-1 max-w-[220px] rounded-xl bg-veda-primary hover:bg-veda-primary-hover py-2.5 text-center text-[12.5px] font-bold uppercase tracking-wider text-veda-text shadow-md transition cursor-pointer flex items-center justify-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
        >
          <span>Book Ceremony</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
