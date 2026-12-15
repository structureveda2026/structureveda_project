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
  Package,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { PATH_CATALOGUE_LIST } from "../data/pathCatalogueData";
import pathCatalogueService, {
  mapApiPathServiceDetailToUi,
} from "../services/pathCatalogueService";
import PathServiceCard from "../components/PathServiceCard";
import PathFaqSection from "../components/PathFaqSection";
import RitualRichTextDescription from "../components/RitualRichTextDescription";
import PublicSEO from "../../../components/common/PublicSEO";
import stepRecitationImg from "../../../assets/images/path/step-recitation.webp";
import whyKashiGhatImg from "../../../assets/images/path/why-kashi-ghat.webp";
import {
  PageFade,
  Reveal,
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
  if (!est) return "About 3 hours";
  const str = String(est).trim();
  if (/^\d+(\.\d+)?$/.test(str)) {
    return `About ${str} hours`;
  }
  return str.toLowerCase().startsWith("about") ? str : `About ${str}`;
};

const formatScholarsText = (min, rec) => {
  const minNum = Number(min) || 0;
  const recNum = Number(rec) || minNum;
  if (!minNum && !recNum) return "Trained Vedic scholars";
  if (minNum === recNum || !minNum) return `${recNum} Vedic scholars`;
  return `${minNum}–${recNum} Vedic scholars`;
};

const HOW_IT_IS_PERFORMED = [
  { step: "1", title: "Sankalpa", desc: "Name, Gotra, and intention are consecrated before beginning." },
  { step: "2", title: "Pothi Preparation", desc: "The sacred Granth, stand, lamp, and offerings are prepared." },
  { step: "3", title: "Recitation", desc: "Trained Vedic scholars chant with classical Swara and meter." },
  { step: "4", title: "Aarti", desc: "Concluding prayers and lamp Aarti mark completion." },
  { step: "5", title: "Prasad & Completion", desc: "Sacred Prasad tokens and completion updates are shared." },
];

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

const PathServiceDetails = () => {
  const { slug } = useParams();

  const staticFallback =
    PATH_CATALOGUE_LIST.find((p) => p.slug === slug) || PATH_CATALOGUE_LIST[0];

  const [service, setService] = useState(
    staticFallback ? mapApiPathServiceDetailToUi(staticFallback) : null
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
              setError("Unable to load Path details. Please check your connection.");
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

  if (loading && !service) {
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
    (p) => p.slug !== service.slug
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

  return (
    <PageFade className="veda-path-scope min-h-screen bg-white text-[#2B241D]">
      <PublicSEO service={service} serviceType="path" />

      {/* Breadcrumb */}
      <div className="border-b border-[#F1E4CC] bg-[#FFF8EB] px-5 py-3.5 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-2 text-[14px] text-[#685C4F]">
          <Link to="/" className="hover:text-[#2B241D]">
            Home
          </Link>
          <span>/</span>
          <Link to="/yagya-puja/path" className="hover:text-[#2B241D]">
            Path
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#2B241D]">{service.name}</span>
        </div>
      </div>

      {/* Main Detail Header */}
      <section className="border-b border-[#F1E4CC] bg-white px-5 pt-6 pb-10 sm:px-8 lg:px-12 lg:pt-8 lg:pb-14">
        <div className="mx-auto max-w-[1280px]">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            {/* 3-Image Gallery Column (0.4s crossfade + animated active thumbnail border) */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#F1E4CC] bg-[#FFF8EB] shadow-sm">
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentSlide}
                      initial={shouldReduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={shouldReduce ? undefined : { opacity: 0 }}
                      transition={{ duration: shouldReduce ? 0 : 0.4, ease: PATH_EASE }}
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
                            prev === 0 ? rawGallery.length - 1 : prev - 1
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
                            prev === rawGallery.length - 1 ? 0 : prev + 1
                          )
                        }
                        className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 cursor-pointer"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </>
                  )}
                </div>

                <div className="flex gap-3 border-t border-[#F1E4CC] bg-[#FFF8EB] p-3">
                  {rawGallery.map((img, i) => {
                    const isThumbActive = currentSlide === i;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setCurrentSlide(i)}
                        className={`relative aspect-[4/3] w-20 overflow-hidden rounded-lg transition-opacity cursor-pointer ${
                          isThumbActive ? "opacity-100" : "opacity-70 hover:opacity-100"
                        }`}
                      >
                        <PathImage
                          src={img}
                          alt={galleryAlts[i] || `${service.name} view ${i + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        {isThumbActive && (
                          <motion.span
                            layoutId="path-detail-thumb-ring"
                            transition={{ duration: shouldReduce ? 0 : 0.25, ease: PATH_EASE }}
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
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#F1E4CC] bg-[#FFF8EB] px-3 py-1 text-[12px] font-semibold uppercase tracking-wider text-[#B45309]">
                    {service.pathType}
                  </span>
                  {service.isKashiAvailable && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#F1E4CC] bg-white px-3 py-1 text-[12px] font-medium text-[#2B241D]">
                      <MapPin size={12} className="text-[#B45309]" />
                      Kashi
                    </span>
                  )}
                  {service.isRemoteAvailable && (
                    <span className="rounded-full border border-[#F1E4CC] bg-white px-3 py-1 text-[12px] font-medium text-[#685C4F]">
                      Remote Available
                    </span>
                  )}
                </div>

                <h1 className="mt-4 font-serif text-[34px] font-semibold leading-[1.14] text-[#2B241D] lg:text-[48px]">
                  {service.name}
                </h1>

                <div className="mt-4 rounded-xl border border-[#F1E4CC] bg-[#FFF8EB] px-4 py-3">
                  <span className="block text-[12px] font-semibold uppercase tracking-wider text-[#B45309]">
                    SACRED SCRIPTURE / GRANTH
                  </span>
                  <p className="mt-0.5 font-sans text-[16px] font-semibold text-[#2B241D]">
                    {service.scripture}
                  </p>
                </div>

                <RitualRichTextDescription
                  content={
                    service.fullDescription ||
                    service.description ||
                    service.shortDescription
                  }
                  className="mt-4 text-[16px] leading-relaxed text-[#685C4F]"
                />

                <div className="mt-5 grid gap-3 sm:grid-cols-2 text-[14px] text-[#685C4F]">
                  <div className="flex items-center gap-2 rounded-xl border border-[#F1E4CC] bg-[#FFF8EB] p-3">
                    <BookOpen size={16} className="text-[#B45309] shrink-0" />
                    <span>
                      <strong className="text-[#2B241D]">Structure:</strong>{" "}
                      {service.chapterStructure}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-[#F1E4CC] bg-[#FFF8EB] p-3">
                    <Clock size={16} className="text-[#B45309] shrink-0" />
                    <span>
                      <strong className="text-[#2B241D]">Duration:</strong>{" "}
                      {formatDurationText(service.estimatedRecitationHours)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Price & Book This Path Strip */}
              <div className="mt-8 rounded-2xl border border-[#F1E4CC] bg-[#FFF8EB] p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[12px] font-semibold uppercase tracking-wider text-[#685C4F]">
                      Dakshina Starting From
                    </span>
                    <div className="font-sans text-[28px] font-bold text-[#2B241D]">
                      ₹{service.startingPrice?.toLocaleString("en-IN")}
                    </div>
                    <span className="text-[14px] text-[#685C4F]">
                      Includes Sankalpa and{" "}
                      {formatScholarsText(
                        service.minimumPandits,
                        service.recommendedPandits
                      )}
                    </span>
                  </div>

                  <Link
                    to={`/yagya-puja/path/${service.slug}/book`}
                    state={{ service }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#FCA312] px-7 py-3.5 text-[15px] font-semibold text-[#2B241D] shadow-sm transition-colors hover:bg-[#E9950B]"
                  >
                    <span>Book This Path</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Available Formats */}
      <section className="border-b border-[#F1E4CC] bg-[#FFF8EB] px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
        <div className="mx-auto max-w-[1280px]">
          <div className="max-w-[680px]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#B45309]">
              RECITATION FORMATS
            </p>
            <h2 className="mt-2 font-serif text-[28px] font-semibold text-[#2B241D] lg:text-[40px]">
              Available Formats for {service.name}
            </h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(service.availableFormats || []).map((fmt, idx) => {
              const isSelected = selectedFormatIndex === idx;
              return (
                <motion.button
                  type="button"
                  key={fmt}
                  onClick={() => setSelectedFormatIndex(idx)}
                  animate={
                    shouldReduce
                      ? undefined
                      : { scale: isSelected ? 1.02 : 1 }
                  }
                  transition={{ duration: shouldReduce ? 0 : 0.2, ease: PATH_EASE }}
                  className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-colors duration-200 cursor-pointer ${
                    isSelected
                      ? "border-[#FCA312] bg-white shadow-md ring-1 ring-[#FCA312]"
                      : "border-[#F1E4CC] bg-white shadow-sm hover:border-[#FCA312]/60"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-semibold uppercase tracking-wider text-[#B45309]">
                        Format {idx + 1}
                      </span>
                      {isSelected && (
                        <CheckCircle2 size={18} className="text-[#B45309]" />
                      )}
                    </div>

                    <h3 className="mt-2 font-sans text-[18px] font-semibold text-[#2B241D]">
                      {formatBadge(fmt)}
                    </h3>

                    <div className="mt-4 space-y-2 border-t border-[#F1E4CC] pt-3 text-[14px] text-[#685C4F]">
                      <div className="flex items-center justify-between">
                        <span>Duration:</span>
                        <span className="font-semibold text-[#2B241D]">
                          {service.availableDurations?.[idx] ||
                            formatDurationText(service.estimatedRecitationHours)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Scholars:</span>
                        <span className="font-semibold text-[#2B241D]">
                          {formatScholarsText(
                            service.minimumPandits,
                            service.recommendedPandits
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          <div className="mt-8">
            <Link
              to={`/yagya-puja/path/${service.slug}/book`}
              state={{
                service,
                selectedFormat: service.availableFormats?.[selectedFormatIndex],
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#FCA312] px-7 py-3.5 text-[15px] font-semibold text-[#2B241D] shadow-sm transition-colors hover:bg-[#E9950B]"
            >
              <span>Book This Path</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* How It's Performed (5 short steps) */}
      <section className="border-b border-[#F1E4CC] bg-white px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
        <div className="mx-auto max-w-[1280px]">
          <div className="max-w-[680px]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#B45309]">
              TRADITIONAL VIDHI
            </p>
            <h2 className="mt-2 font-serif text-[28px] font-semibold text-[#2B241D] lg:text-[40px]">
              How It&apos;s Performed
            </h2>
          </div>

          <Stagger className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {HOW_IT_IS_PERFORMED.map((item) => (
              <StaggerItem
                key={item.step}
                className="rounded-2xl border border-[#F1E4CC] bg-[#FFF8EB] p-5"
              >
                <span className="text-[12px] font-semibold uppercase tracking-wider text-[#B45309]">
                  Step {item.step}
                </span>
                <h3 className="mt-1 font-sans text-[18px] font-semibold text-[#2B241D]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#685C4F]">
                  {item.desc}
                </p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* What's Included (from data) */}
      {service.samagri && service.samagri.length > 0 && (
        <section className="border-b border-[#F1E4CC] bg-[#FFF8EB] px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
          <div className="mx-auto max-w-[1280px]">
            <div className="max-w-[680px]">
              <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#B45309]">
                SAMAGRI &amp; ARRANGEMENTS
              </p>
              <h2 className="mt-2 font-serif text-[28px] font-semibold text-[#2B241D] lg:text-[40px]">
                What&apos;s Included
              </h2>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              {service.samagri.map((item, idx) => {
                const itemName =
                  typeof item === "string" ? item : item?.name || "Samagri Item";
                return (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#F1E4CC] bg-white px-4 py-2.5 text-[14px] font-medium text-[#2B241D]"
                  >
                    <Package size={15} className="text-[#B45309]" />
                    {itemName}
                  </span>
                );
              })}
            </div>

            {service.prasad && (
              <div className="mt-6 rounded-2xl border border-[#F1E4CC] bg-white p-5 text-[16px] text-[#685C4F]">
                <strong className="text-[#2B241D]">Prasad &amp; Completion:</strong>{" "}
                {service.prasad}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3–4 FAQs */}
      <PathFaqSection faqs={detailFaqs} showCustomStrip={false} />

      {/* Related Path Services */}
      <section className="bg-[#FFF8EB] px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-[28px] font-semibold text-[#2B241D] lg:text-[40px]">
              Explore Other Scripture Recitations
            </h2>
            <Link
              to="/yagya-puja/path"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#B45309] hover:text-[#2B241D]"
            >
              <span>All Path Services</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <Stagger className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedPaths.map((rel) => (
              <StaggerItem key={rel.id || rel.slug}>
                <PathServiceCard service={rel} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </PageFade>
  );
};

export default PathServiceDetails;
