import BirthDetailsForm from "../booking/BirthDetailsForm";
import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import StarField from "../hero/StarField";
import { FORM_CONTENT } from "../../data/astroReportBooking";
import { SECTION_IDS } from "../../data/astroReportContent";
import { submitAstroReportBooking } from "../../services/astroReportBookingService";

const BookingFormSection = () => (
  <section
    id={SECTION_IDS.birthDetails}
    aria-labelledby="ar-form-heading"
    className="ar-cosmic-bg relative isolate scroll-mt-20 overflow-hidden pb-28 pt-20 sm:pb-32 sm:pt-24 lg:pb-40 lg:pt-28"
  >
    <StarField />
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c5a15d]/70 to-transparent" aria-hidden="true" />

    <div className="relative mx-auto max-w-[880px] px-4 sm:px-8">
      <Reveal>
        <SectionHeading
          id="ar-form-heading"
          eyebrow={FORM_CONTENT.eyebrow}
          title={FORM_CONTENT.heading}
          tone="dark"
        />
        <p className="mx-auto mt-6 max-w-[38rem] text-center text-[15.5px] leading-[1.8] text-[#f7f3e9]/75">
          {FORM_CONTENT.description}
        </p>
      </Reveal>

      <Reveal delay={100} className="mt-10 lg:mt-12">
        <BirthDetailsForm onSubmit={submitAstroReportBooking} />
      </Reveal>
    </div>

    {/* Ivory arch into the site footer */}
    <div className="pointer-events-none absolute inset-x-0 bottom-0" aria-hidden="true">
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="block h-[40px] w-full sm:h-[60px] lg:h-[80px]">
        <path d="M0 90V46Q720 -22 1440 46V90Z" fill="#f7f3e9" />
        <path d="M0 46Q720 -22 1440 46" fill="none" stroke="#c5a15d" strokeOpacity="0.7" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  </section>
);

export default BookingFormSection;