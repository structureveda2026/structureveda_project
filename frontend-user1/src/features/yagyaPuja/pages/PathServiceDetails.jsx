import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  Users,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { PATH_CATALOGUE_LIST } from "../data/pathCatalogueData";
import pathCatalogueService, {
  mapApiPathServiceDetailToUi,
} from "../services/pathCatalogueService";
import PathServiceCard from "../components/PathServiceCard";
import RitualRichTextDescription from "../components/RitualRichTextDescription";
import PathDetailSections from "../components/PathDetailSections";
import WishlistHeartButton from "../../wishlist/components/WishlistHeartButton";
import PublicSEO from "../../../components/common/PublicSEO";
import stepRecitationImg from "../../../assets/images/path/step-recitation.webp";
import whyKashiGhatImg from "../../../assets/images/path/why-kashi-ghat.webp";
import {
  PageFade,
  Stagger,
  StaggerItem,
  PathImage,
  PATH_EASE,
} from "../components/motion/PathMotion";

const formatBadge = (fmt) => {
  if (fmt === "single_session") return "Single Session";
  if (fmt === "same_day") return "Same-Day Extended";
  if (fmt === "multi_day") return "Multi-Day Anushthan";
  if (fmt === "custom_request") return "Custom Schedule";
  return fmt;
};

const formatDurationText = (est) => {
  if (!est) return "Duration on request";
  const str = String(est).trim();
  if (/^\d+(\.\d+)?$/.test(str)) {
    return `About ${str} hours`;
  }
  return str.toLowerCase().startsWith("about") ? str : `About ${str}`;
};

const formatScholarsText = (min, rec) => {
  const count = Number(rec) || Number(min) || 0;
  if (!count) return "Trained Vedic scholars";
  return count === 1 ? "1 Vedic scholar" : `${count} Vedic scholars`;
};

const DEFAULT_DETAIL_FAQS = [
  {
    q: "How is this Path initiated with my Sankalpa?",
    a: "Before the recitation begins, the presiding scholar recites your name, Gotra, and family details in the opening Sankalpa.",
  },
  {
    q: "Are Puja Samagri and Granth arrangements included?",
    a: "Yes. Essential recitation items including the sacred Granth, ghee lamp, sandalwood, akshat, and flowers are arranged as part of the Path.",
  },
  {
    q: "Can I participate remotely if I cannot visit Kashi?",
    a: "Yes. Your Sankalpa is consecrated on your behalf in Kashi. Recording or live viewing is not guaranteed; if available it will be mentioned on the listing.",
  },
  {
    q: "Can family members be included in the Sankalpa?",
    a: "Yes. Family members' names and Gotras can be included during booking when supported for this Path.",
  },
];

function PathServiceDetails() {
  const { slug } = useParams();
  return <PathDetail key={slug} />;
}
const PathDetail = () => {
  const { slug } = useParams();

  const staticFallback = PATH_CATALOGUE_LIST.find((p) => p.slug === slug);

  const [service, setService] = useState(
    staticFallback ? mapApiPathServiceDetailToUi(staticFallback) : null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedFormatIndex, setSelectedFormatIndex] = useState(0);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    let isCancelled = false;
    window.scrollTo({ top: 0, behavior: "smooth" });

    const timer = setTimeout(() => {
      setLoading(true);
      setError(null);
      setCurrentSlide(0);
      setSelectedFormatIndex(0);

      pathCatalogueService
        .getPathServiceBySlug(slug)
        .then((data) => {
          if (!isCancelled) {
            if (data) {
              setService(data);
              if (data.name) {
                document.title = `${data.name} | Path & Recitations | Veda Structure`;
              }
            } else {
              const local = PATH_CATALOGUE_LIST.find((p) => p.slug === slug);
              if (local) {
                const mapped = mapApiPathServiceDetailToUi(local);
                setService(mapped);
                document.title = `${mapped.name} | Path & Recitations | Veda Structure`;
              } else {
                setError("The requested Path service was not found.");
              }
            }
            setLoading(false);
          }
        })
        .catch(() => {
          if (!isCancelled) {
            const local = PATH_CATALOGUE_LIST.find((p) => p.slug === slug);
            if (local) {
              const mapped = mapApiPathServiceDetailToUi(local);
              setService(mapped);
              document.title = `${mapped.name} | Path & Recitations | Veda Structure`;
            } else {
              setError(
                "Unable to load Path details. Please check your connection.",
              );
            }
            setLoading(false);
          }
        });
    }, 0);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-white p-6 text-center">
        <RefreshCw size={26} className="animate-spin text-[#B45309]" />
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-white p-6 text-center">
        <div className="max-w-[460px] rounded-2xl border border-[#F1E4CC] bg-[#FFF8EB] p-8 shadow-sm">
          <AlertCircle size={28} className="mx-auto text-[#DC2626]" />
          <h1 className="mt-4 font-serif text-[34px] font-semibold text-[#2B241D]">
            Recitation Not Found
          </h1>
          <p className="mt-2 text-[16px] text-[#685C4F]">
            {error || "The requested Path service could not be located."}
          </p>
          <div className="mt-6">
            <Link
              to="/yagya-puja/path"
              className="inline-block rounded-full bg-[#FCA312] px-6 py-2.5 text-[14px] font-semibold text-[#2B241D] hover:bg-[#E9950B]"
            >
              Back to Path Catalogue
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Always ensure 3-image gallery: card image, recitation scene, Kashi ghat setting
  const primaryImg = service.image || service.bannerImage;
  const rawGallery =
    Array.isArray(service.gallery) && service.gallery.length >= 3
      ? service.gallery.slice(0, 3)
      : [primaryImg, stepRecitationImg, whyKashiGhatImg];

  const galleryAlts = [
    service.imageAlt || `${service.name} sacred scripture and temple setup`,
    `Vedic scholar reciting ${service.name} with pothi and brass diya`,
    `Kashi stone ghats along the Ganga river for ${service.name}`,
  ];

  const relatedPaths = PATH_CATALOGUE_LIST.filter(
    (p) => p.slug !== service.slug,
  )
    .slice(0, 3)
    .map(mapApiPathServiceDetailToUi);

  const detailFaqs =
    Array.isArray(service.faqs) && service.faqs.length >= 3
      ? service.faqs.slice(0, 4).map((f) => ({
          q: f.q || f.question,
          a: f.a || f.answer,
        }))
      : DEFAULT_DETAIL_FAQS;

  const formats = service.availableFormats || [];
  const selectedFormat = formats[selectedFormatIndex];
  const booking = {
    to:
      "/yagya-puja/path/" +
      service.slug +
      "/book" +
      (selectedFormat ? "?format=" + encodeURIComponent(selectedFormat) : ""),
    state: { service, selectedFormat },
  };
  const price = service.startingPrice?.toLocaleString("en-IN");
  const bookButton = (
    <Link
      {...booking}
      className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-veda-primary px-5 py-3 text-sm font-bold text-veda-text shadow-[0_5px_16px_#fca31240] transition-colors hover:bg-veda-secondary focus-visible:outline-2 focus-visible:outline-offset-4 sm:px-8 sm:text-base"
    >
      Book This Path <ArrowRight size={18} />
    </Link>
  );
  return (
    <>
      <PageFade className="veda-path-scope min-h-screen bg-white pb-24 text-[#2B241D] lg:pb-0">
        <PublicSEO service={service} serviceType={"path"} />
        {/* Main Detail Header */}
        <section className="bg-gradient-to-b from-veda-surface-tint/45 to-white px-4 py-6 sm:px-6 sm:py-9 lg:px-8 lg:py-12">
          <div className="mx-auto max-w-[1200px]">
            <div className="grid items-center gap-7 md:grid-cols-12 md:gap-8 lg:gap-12">
              {/* 3-Image Gallery Column (0.4s crossfade + animated active thumbnail border) */}
              <div className="min-w-0 md:col-span-6">
                <div className="relative overflow-hidden rounded-[26px] border border-veda-border bg-white p-2 shadow-[0_14px_40px_rgba(80,60,30,0.08)]">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-[#1f160f]">
                    <WishlistHeartButton
                      itemType="path"
                      itemId={service.id}
                      slug={service.slug}
                      name={service.name}
                      className="absolute right-4 top-4 z-10"
                    />
                    {service.isFeatured && (
                      <span className="absolute left-4 top-4 z-10 rounded-full border border-amber-300/50 bg-black/70 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-200">
                        Featured
                      </span>
                    )}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentSlide}
                        initial={shouldReduce ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={shouldReduce ? undefined : { opacity: 0 }}
                        transition={{
                          duration: shouldReduce ? 0 : 0.4,
                          ease: PATH_EASE,
                        }}
                        className="h-full w-full"
                      >
                        <PathImage
                          src={rawGallery[currentSlide]}
                          alt={galleryAlts[currentSlide] || service.name}
                          loading="eager"
                          className="h-full w-full object-cover"
                        />
                      </motion.div>
                    </AnimatePresence>

                    {rawGallery.length > 1 && (
                      <>
                        <button
                          type="button"
                          aria-label="Previous image"
                          onClick={() =>
                            setCurrentSlide((prev) =>
                              prev === 0 ? rawGallery.length - 1 : prev - 1,
                            )
                          }
                          className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 cursor-pointer"
                        >
                          <ChevronLeft size={18} />
                        </button>
                        <button
                          type="button"
                          aria-label="Next image"
                          onClick={() =>
                            setCurrentSlide((prev) =>
                              prev === rawGallery.length - 1 ? 0 : prev + 1,
                            )
                          }
                          className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 cursor-pointer"
                        >
                          <ChevronRight size={18} />
                        </button>
                      </>
                    )}
                  </div>

                  <div className="absolute inset-x-2 bottom-2 flex justify-center gap-2 rounded-b-[20px] bg-gradient-to-t from-black/70 to-transparent pt-6 pb-3">
                    {rawGallery.map((img, i) => {
                      const isThumbActive = currentSlide === i;
                      return (
                        <button
                          key={i}
                          type="button"
                          aria-pressed={isThumbActive}
                          aria-label={"Show image " + (i + 1)}
                          onClick={() => setCurrentSlide(i)}
                          className={`relative aspect-[4/3] w-12 ring-1 ring-white/60 sm:w-14 overflow-hidden rounded-lg transition-opacity cursor-pointer ${
                            isThumbActive
                              ? "opacity-100"
                              : "opacity-70 hover:opacity-100"
                          }`}
                        >
                          <PathImage
                            src={img}
                            alt={
                              galleryAlts[i] || `${service.name} view ${i + 1}`
                            }
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                          {isThumbActive && (
                            <motion.span
                              layoutId="path-detail-thumb-ring"
                              transition={{
                                duration: shouldReduce ? 0 : 0.25,
                                ease: PATH_EASE,
                              }}
                              className="pointer-events-none absolute inset-0 rounded-lg border-2 border-[#FCA312]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Service Summary Column */}
              <div className="min-w-0 md:col-span-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#F1E4CC] bg-[#FFF8EB] px-3 py-1 text-[13px] font-semibold uppercase tracking-wider text-[#B45309]">
                      {service.pathType}
                    </span>
                    {service.isKashiAvailable && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#F1E4CC] bg-white px-3 py-1 text-[13px] font-medium text-[#2B241D]">
                        <MapPin size={13} className="text-[#B45309]" />
                        Kashi
                      </span>
                    )}
                    {service.isRemoteAvailable && (
                      <span className="rounded-full border border-[#F1E4CC] bg-white px-3 py-1 text-[13px] font-medium text-[#685C4F]">
                        Remote Available
                      </span>
                    )}
                  </div>

                  <h1 className="mt-3 font-serif text-[28px] font-bold leading-[1.15] tracking-[-0.015em] text-veda-text md:text-[32px] lg:text-[38px] xl:text-[40px]">
                    {service.name}
                  </h1>

                  {service.scripture && (
                    <p className="mt-2 flex items-center gap-2 font-serif text-lg italic text-[#b45309]">
                      <BookOpen size={17} className="shrink-0" />
                      {service.scripture}
                    </p>
                  )}
                </div>
                {service.shortDescription && (
                  <RitualRichTextDescription
                    content={service.shortDescription}
                    className="mt-2 line-clamp-3 text-sm leading-relaxed text-veda-muted"
                  />
                )}
                <div id="path-book" className="mt-4 scroll-mt-52">
                  {formats.length > 0 ? (
                    <fieldset>
                      <legend className="mb-2 text-xs uppercase tracking-widest font-semibold text-veda-muted">
                        {formats.length > 1
                          ? "Choose your format"
                          : "Recitation format"}
                      </legend>
                      <div
                        className={
                          formats.length > 1
                            ? "grid gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2"
                            : "grid"
                        }
                      >
                        {formats.map((fmt, index) => (
                          <label key={fmt} className="relative cursor-pointer">
                            <input
                              type="radio"
                              name="path-format"
                              value={fmt}
                              checked={index === selectedFormatIndex}
                              onChange={() => setSelectedFormatIndex(index)}
                              className="peer sr-only"
                            />
                            <span className="flex h-full flex-col gap-1 rounded-xl border border-veda-border px-3 py-2 transition-colors hover:border-veda-primary peer-checked:border-veda-primary peer-checked:bg-[#fff8eb] peer-checked:ring-1 peer-checked:ring-veda-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4">
                              <span className="flex items-center justify-between gap-2 text-[15px] font-bold">
                                {formatBadge(fmt)}
                                {index === selectedFormatIndex ? (
                                  <CheckCircle2
                                    className="shrink-0 fill-veda-primary text-white"
                                    size={22}
                                  />
                                ) : (
                                  <span className="size-5 shrink-0 rounded-full border border-[#cec0ae]" />
                                )}
                              </span>
                              <span className="flex items-start gap-2 text-sm leading-relaxed text-veda-muted">
                                <Clock
                                  size={15}
                                  className="mt-1 shrink-0 text-[#b45309]"
                                />
                                {service.availableDurations?.[index] ||
                                  formatDurationText(
                                    service.estimatedRecitationHours,
                                  )}
                              </span>
                            </span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  ) : (
                    <p>
                      {formatDurationText(service.estimatedRecitationHours)}
                    </p>
                  )}
                  <p className="mt-4 flex items-center gap-2 text-sm text-veda-muted">
                    <Users className="shrink-0 text-[#b45309]" size={17} />
                    Includes Sankalpa and{" "}
                    {formatScholarsText(
                      service.minimumPandits,
                      service.recommendedPandits,
                    )}
                  </p>
                </div>
                <div className="mt-4 border-t border-veda-border pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#89501a]">
                        Dakshina from
                      </p>
                      <strong className="text-[30px]">&#8377;{price}</strong>
                    </div>
                    <div className="hidden lg:block">{bookButton}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <PathDetailSections
          service={service}
          faqs={detailFaqs}
          duration={
            service.availableDurations?.[selectedFormatIndex] ||
            formatDurationText(service.estimatedRecitationHours)
          }
          format={formatBadge(selectedFormat)}
          scholars={formatScholarsText(
            service.minimumPandits,
            service.recommendedPandits,
          )}
        />
        {/* Related Path Services */}
        <section
          id="path-related"
          className="bg-white px-5 py-10 sm:px-8 lg:px-12 lg:py-16"
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif text-[28px] font-semibold text-[#2B241D] lg:text-[40px]">
                Explore Other{" "}
                <span className="text-veda-primary">Recitations</span>
              </h2>
              <Link
                to="/yagya-puja/path/all-services"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#B45309] hover:text-[#2B241D]"
              >
                <span>All Path Services</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <Stagger className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPaths.map((rel) => (
                <StaggerItem key={rel.id || rel.slug}>
                  <PathServiceCard showcase service={rel} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      </PageFade>
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-2 border-t border-veda-border bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_24px_#30180012] lg:hidden">
        <div className="min-w-0" aria-live="polite">
          <p className="truncate text-xs text-veda-muted">
            {selectedFormat ? formatBadge(selectedFormat) : service.name}
          </p>
          <p className="text-sm">
            From <strong className="text-lg">&#8377;{price}</strong>
          </p>
        </div>
        {bookButton}
      </div>
    </>
  );
};

export default PathServiceDetails;
