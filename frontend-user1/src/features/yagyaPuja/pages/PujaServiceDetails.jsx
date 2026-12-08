import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Sparkles,
  ArrowRight,
  MapPin,
  Clock,
  Landmark,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Sun,
  ScrollText,
  BookOpen,
  Flame,
  Calendar,
  Star,
  Video,
  Gift,
} from "lucide-react";
import pujaCatalogueService, {
  getServiceFallbackImage,
} from "../../../services/pujaCatalogueService";
import PujaServiceCard from "../components/PujaServiceCard";
import RitualRichTextDescription, {
  stripHtmlToPlainText,
} from "../components/RitualRichTextDescription";
import WishlistHeartButton from "../../wishlist/components/WishlistHeartButton";
import pujaDevotionalAltarImg from "../../../assets/images/puja/puja-devotional-altar.webp.png";
import pujaFamilyImg from "../../../assets/images/puja/puja-family.webp.png";
import pujaSankalpaImg from "../../../assets/images/puja/puja-sankalpa.webp.png";
import pujaKashiImg from "../../../assets/images/puja/puja-kashi.webp.png";
import pujaRitualSetupImg from "../../../assets/images/puja/puja-ritual-setup.webp.png";
import pujaSamagriImg from "../../../assets/images/puja/puja-samagri.webp.png";
import pujaPanditImg from "../../../assets/images/puja/puja-pandit.webp.png";
import pujaSacredDetailsImg from "../../../assets/images/puja/puja-sacred-details.webp.png";
import sacredVedicTempleBg from "../../../assets/images/sacred-vedic-temple-hero-bg.jpg";
import PublicSEO from "../../../components/common/PublicSEO";

const INSIGHT_ICONS = [ScrollText, Sparkles, BookOpen, Flame, Sun, ShieldCheck];

const BENEFIT_FALLBACK_IMAGES = [
  pujaDevotionalAltarImg,
  pujaKashiImg,
  pujaSankalpaImg,
  pujaFamilyImg,
  pujaRitualSetupImg,
  pujaSamagriImg,
  pujaPanditImg,
  pujaSacredDetailsImg,
];

const pickBenefitVisualImage = (benefit, usedImages) => {
  const explicit = [benefit?.image, benefit?.imageUrl, benefit?.bannerImage].find(
    (val) => typeof val === "string" && val.trim().length > 0
  );
  if (explicit) return explicit.trim();

  const text = `${benefit?.title || ""} ${benefit?.description || ""}`.toLowerCase();
  const candidates = [];

  if (/\b(family|household|conjugal|marriage|pitri|ancestr|generation)\b/.test(text)) {
    candidates.push(pujaFamilyImg);
  }
  if (/\b(peace|clarity|wisdom|intellect|mind|anxiet|calm|focus|awareness|rejuvenat)\b/.test(text)) {
    candidates.push(pujaDevotionalAltarImg);
  }
  if (/\b(protect|shield|fearless|ganga|cleansing|dosha|negativ)\b/.test(text)) {
    candidates.push(pujaKashiImg);
  }
  if (/\b(sankalp|begin|venture|roadblock|obstacle|prosper|wealth|abundance|career|success)\b/.test(text)) {
    candidates.push(pujaSankalpaImg);
  }
  if (/\b(planet|karma|karmic|navagraha|mahadasha|sade)\b/.test(text)) {
    candidates.push(pujaRitualSetupImg);
  }
  if (/\b(samagri|offering|tradition|devotion|prayer)\b/.test(text)) {
    candidates.push(pujaSamagriImg);
  }
  if (/\b(vitality|resilience|strength|mantra|chant)\b/.test(text)) {
    candidates.push(pujaPanditImg);
  }

  for (const img of [...candidates, ...BENEFIT_FALLBACK_IMAGES]) {
    if (!usedImages.has(img)) {
      usedImages.add(img);
      return img;
    }
  }
  return BENEFIT_FALLBACK_IMAGES[usedImages.size % BENEFIT_FALLBACK_IMAGES.length];
};

const getBenefitBadgeLabel = (benefit, service) => {
  const explicitBadge = [benefit?.category, benefit?.badge, benefit?.tag].find(
    (val) => typeof val === "string" && val.trim().length > 0
  );
  if (explicitBadge) return explicitBadge.trim();

  const text = `${benefit?.title || ""} ${benefit?.description || ""}`.toLowerCase();
  if (benefit?.icon === "ShieldCheck" || /\b(protect|shield|fearless|dosha|negativ)\b/.test(text)) {
    return "Protection";
  }
  if (benefit?.icon === "Heart" || /\b(family|household|conjugal|marriage|pitri|harmony|wellbeing)\b/.test(text)) {
    return "Family & Harmony";
  }
  if (/\b(prosper|wealth|abundance|career|success|venture|roadblock|obstacle)\b/.test(text)) {
    return "Growth & Grace";
  }
  if (/\b(planet|karma|karmic|navagraha|cleansing|mahadasha)\b/.test(text)) {
    return "Karmic Balance";
  }
  if (benefit?.icon === "Sun" || /\b(peace|clarity|wisdom|intellect|focus|awareness|rejuvenat)\b/.test(text)) {
    return "Inner Clarity";
  }
  return service?.category?.name || service?.purposeCategory || "Sacred Blessing";
};

const extractBenefitExtraDetails = (benefit) => {
  const existingDesc = String(benefit?.description || "").trim();
  const existingTitle = String(benefit?.title || "").trim();
  const rawDetail = [
    benefit?.details,
    benefit?.extendedDescription,
    benefit?.moreInfo,
    benefit?.additionalInfo,
    benefit?.longDescription,
  ].find(
    (val) =>
      typeof val === "string" &&
      val.trim().length > 0 &&
      val.trim() !== existingDesc &&
      val.trim() !== existingTitle
  );
  const rawPoints = Array.isArray(benefit?.points)
    ? benefit.points
    : Array.isArray(benefit?.highlights)
      ? benefit.highlights
      : [];
  const points = rawPoints
    .map((pt) => (typeof pt === "string" ? pt.trim() : ""))
    .filter(Boolean);

  return {
    detailText: rawDetail ? rawDetail.trim() : null,
    detailPoints: points,
    hasExtra: Boolean((rawDetail && rawDetail.trim()) || points.length > 0),
  };
};

const getBenefitsGridClass = (count) => {
  if (count === 1) return "mx-auto max-w-[380px] grid-cols-1";
  if (count === 2) return "mx-auto max-w-[780px] grid-cols-1 sm:grid-cols-2";
  if (count === 3) return "mx-auto max-w-[1080px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";
};

const getInclusionsGridClass = (count) => {
  if (count === 1) return "mx-auto max-w-[460px] grid-cols-1";
  if (count === 2) return "mx-auto max-w-[820px] grid-cols-1 sm:grid-cols-2";
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
};

const pickSignificanceFeaturedImage = (service, fallbackImg) => {
  if (Array.isArray(service?.galleryImages) && service.galleryImages.length > 1) {
    return service.galleryImages[1];
  }
  if (Array.isArray(service?.galleryImages) && service.galleryImages.length > 0) {
    return service.galleryImages[0];
  }
  return pujaSacredDetailsImg || service?.bannerImage || service?.image || fallbackImg;
};

const parseSignificanceCard = (item, idx, service) => {
  const indexLabel = `Insight ${String(idx + 1).padStart(2, "0")}`;
  const defaultTitle = `${service?.deity ? `${service.deity} ` : "Vedic "}Significance`;
  const tag = service?.purposeCategory || service?.category?.name || service?.deity || "Sacred Tradition";

  if (item && typeof item === "object") {
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const description = typeof item.description === "string" ? item.description.trim() : "";
    return {
      title: title || defaultTitle,
      description: description || title,
      tag: typeof item.tag === "string" && item.tag.trim() ? item.tag.trim() : tag,
      badge: indexLabel,
    };
  }

  const rawText = String(item || "").trim();
  const numberedDoubleSpace = rawText.match(/^\d+\.\s+([^\s].{2,45}?)\s{2,}(.+)$/);
  if (numberedDoubleSpace) {
    return {
      title: numberedDoubleSpace[1].trim(),
      description: numberedDoubleSpace[2].trim(),
      tag,
      badge: indexLabel,
    };
  }

  const colonMatch = rawText.match(/^(?:\d+\.\s*)?([^:]{3,55}):\s+(.+)$/);
  if (colonMatch) {
    return {
      title: colonMatch[1].trim(),
      description: colonMatch[2].trim(),
      tag,
      badge: indexLabel,
    };
  }

  return {
    title: `${defaultTitle} • ${String(idx + 1).padStart(2, "0")}`,
    description: rawText,
    tag,
    badge: indexLabel,
  };
};

const pickInclusionIcon = (text) => {
  const t = String(text || "").toLowerCase();
  if (/\b(video|hd|recording|update)\b/.test(t)) return Video;
  if (/\b(prasad|prasadam|raksha|thread|coin|deliver|sent|dispatch)\b/.test(t)) return Gift;
  if (/\b(sankalp|gotra|name|dedication)\b/.test(t)) return ScrollText;
  if (/\b(acharya|purohit|priest|brahmin|sadhaka|vidhi|mantra|recitation|stotram|avartan|suktam|japa|chanting)\b/.test(t)) {
    return BookOpen;
  }
  if (/\b(samagri|ghee|bilva|durva|flower|kumkum|sindoor|modak|havan|samidha|panchamrit|gangajal|oil|lamp|deep|coconut)\b/.test(t)) {
    return Flame;
  }
  return CheckCircle2;
};

const pickInclusionBadge = (iconComponent) => {
  if (iconComponent === Video) return "Digital Update";
  if (iconComponent === Gift) return "Prasad & Raksha";
  if (iconComponent === ScrollText) return "Gotra Sankalp";
  if (iconComponent === BookOpen) return "Vedic Vidhi";
  if (iconComponent === Flame) return "Sacred Samagri";
  return "Ceremony Essential";
};

const parseInclusionCard = (item, idx) => {
  const indexTag = `Included ${String(idx + 1).padStart(2, "0")}`;

  if (item && typeof item === "object") {
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const description = typeof item.description === "string" ? item.description.trim() : "";
    const combined = `${title} ${description}`;
    const Icon = pickInclusionIcon(combined);
    return {
      title: title || description,
      description: title && description ? description : null,
      tag: indexTag,
      badge: typeof item.badge === "string" && item.badge.trim() ? item.badge.trim() : pickInclusionBadge(Icon),
      Icon,
    };
  }

  const rawText = String(item || "").trim();
  const Icon = pickInclusionIcon(rawText);
  const badge = pickInclusionBadge(Icon);

  const parenMatch = rawText.match(/^([^()]{4,90})\s*\(([^()]{4,160})\)$/);
  if (parenMatch) {
    return {
      title: parenMatch[1].trim(),
      description: parenMatch[2].trim(),
      tag: indexTag,
      badge,
      Icon,
    };
  }

  const colonMatch = rawText.match(/^([^:]{3,65}):\s+(.+)$/);
  if (colonMatch) {
    return {
      title: colonMatch[1].trim(),
      description: colonMatch[2].trim(),
      tag: indexTag,
      badge,
      Icon,
    };
  }

  return {
    title: rawText,
    description: null,
    tag: indexTag,
    badge,
    Icon,
  };
};

const STEP_VISUAL_IMAGES = [
  pujaSankalpaImg,
  pujaRitualSetupImg,
  pujaSamagriImg,
  pujaSacredDetailsImg,
  pujaPanditImg,
  pujaDevotionalAltarImg,
  pujaFamilyImg,
  pujaKashiImg,
];

const pickStepVisualImage = (step, idx, serviceFallbackImg) => {
  const explicit = [step?.image, step?.imageUrl, step?.bannerImage].find(
    (val) => typeof val === "string" && val.trim().length > 0
  );
  if (explicit) return explicit.trim();

  const text = `${step?.title || ""} ${step?.description || ""}`.toLowerCase();
  if (/\b(sankalp|sthapana|kalash|ghat|aavahan|swasti)\b/.test(text) && idx === 0) {
    return pujaSankalpaImg;
  }
  if (/\b(durva|abhishek|panchamrit|offering|archana|naivedya|modak|deep|samagri|floral)\b/.test(text)) {
    return idx % 2 === 1 ? pujaSamagriImg : pujaRitualSetupImg;
  }
  if (/\b(mantra|chant|japa|atharvashirsha|suktam|rudram|prashna|stotram)\b/.test(text)) {
    return pujaPanditImg;
  }
  if (/\b(aarti|prasad|prasadam|bhasma|purnahuti|conclud|closing)\b/.test(text)) {
    return pujaSacredDetailsImg;
  }
  return STEP_VISUAL_IMAGES[idx % STEP_VISUAL_IMAGES.length] || serviceFallbackImg;
};

const getProcedureGridClass = (count) => {
  if (count === 1) return "mx-auto max-w-[380px] grid-cols-1";
  if (count === 2) return "mx-auto max-w-[780px] grid-cols-1 sm:grid-cols-2";
  if (count === 3 || count === 5 || count === 6) {
    return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  }
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";
};

const getRelatedGridClass = (count) => {
  if (count === 1) return "max-w-[400px] grid-cols-1";
  if (count === 2) return "max-w-[820px] grid-cols-1 sm:grid-cols-2";
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
};

const getParticipationDescription = (rawMode) => {
  const mode = String(rawMode || "hybrid").toLowerCase();
  if (mode === "remote" || mode === "online") {
    return "Performed on your behalf by Vedic Acharyas via personalized Gotra Sankalpa with ritual updates.";
  }
  if (mode === "in_person" || mode === "offline") {
    return "Attended directly in person at the designated consecrated temple or Kashi sanctum.";
  }
  return "Available both in person at the shrine and remotely through personalized Gotra Sankalpa.";
};

const extractHeroSocialProof = (service) => {
  if (!service || typeof service !== "object") {
    return { rating: null, reviewCount: null, bookedCount: null, avatars: [], hasAny: false };
  }

  const rawRating = service.rating ?? service.averageRating;
  const parsedRating =
    typeof rawRating === "number"
      ? rawRating
      : typeof rawRating === "string" && rawRating.trim() !== ""
        ? Number(rawRating)
        : NaN;
  const rating =
    Number.isFinite(parsedRating) && parsedRating > 0
      ? Number.isInteger(parsedRating)
        ? parsedRating.toFixed(1)
        : String(parsedRating)
      : null;

  const rawReviews = Array.isArray(service.reviews) ? service.reviews : [];
  const rawReviewCount =
    service.reviewCount ??
    service.reviewsCount ??
    (rawReviews.length > 0 ? rawReviews.length : null);
  const parsedReviewCount =
    typeof rawReviewCount === "number"
      ? rawReviewCount
      : typeof rawReviewCount === "string" && rawReviewCount.trim() !== ""
        ? Number(rawReviewCount)
        : NaN;
  const reviewCount =
    Number.isFinite(parsedReviewCount) && parsedReviewCount > 0
      ? parsedReviewCount
      : typeof rawReviewCount === "string" &&
        rawReviewCount.trim() !== "" &&
        Number.isNaN(parsedReviewCount)
        ? rawReviewCount.trim()
        : null;

  const rawBooked = service.bookingCount ?? service.bookedCount ?? service.totalBookings;
  const bookedCount =
    typeof rawBooked === "number"
      ? rawBooked > 0
        ? rawBooked.toLocaleString("en-IN")
        : null
      : typeof rawBooked === "string" && rawBooked.trim() !== "" && rawBooked.trim() !== "0"
        ? rawBooked.trim()
        : null;

  const rawAvatarSource = Array.isArray(service.bookedAvatars)
    ? service.bookedAvatars
    : Array.isArray(service.userAvatars)
      ? service.userAvatars
      : rawReviews;

  const avatars = rawAvatarSource
    .filter((entry) => entry && typeof entry === "object")
    .map((entry, idx) => {
      const avatarUrl =
        typeof entry.avatarUrl === "string"
          ? entry.avatarUrl.trim()
          : typeof entry.avatar === "string"
            ? entry.avatar.trim()
            : "";
      const name =
        typeof entry.name === "string"
          ? entry.name.trim()
          : typeof entry.userName === "string"
            ? entry.userName.trim()
            : "";
      if (!avatarUrl) return null;
      const initials = name
        ? name
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0].toUpperCase())
          .join("")
        : "D";
      return {
        id: entry.id || `avatar-${idx}`,
        avatarUrl,
        name: name || "Devotee",
        initials,
      };
    })
    .filter(Boolean)
    .slice(0, 5);

  return {
    rating,
    reviewCount,
    bookedCount,
    avatars,
    hasAny: Boolean(rating || reviewCount || bookedCount || avatars.length > 0),
  };
};

const HeroSocialAvatar = ({ avatar }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <span
        title={avatar.name}
        className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-veda-background bg-veda-surface-tint font-serif text-[10px] font-bold text-veda-warning shadow-2xs ring-1 ring-veda-border/60"
      >
        {avatar.initials}
      </span>
    );
  }

  return (
    <img
      src={avatar.avatarUrl}
      alt={avatar.name}
      title={avatar.name}
      onError={() => setImgFailed(true)}
      className="h-7 w-7 rounded-full border-2 border-veda-background object-cover shadow-2xs ring-1 ring-veda-border/60"
      loading="eager"
    />
  );
};

const MANDALA_DEGREES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

const DecorativeMandala = ({ className = "" }) => (
  <svg aria-hidden="true" viewBox="0 0 240 240" fill="none" className={className}>
    <circle cx="120" cy="120" r="108" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
    <circle cx="120" cy="120" r="84" stroke="currentColor" strokeWidth="1.2" />
    <circle cx="120" cy="120" r="56" stroke="currentColor" strokeWidth="1" />
    <circle cx="120" cy="120" r="24" stroke="currentColor" strokeWidth="1.2" />
    {MANDALA_DEGREES.map((deg) => (
      <g key={deg} transform={`rotate(${deg} 120 120)`}>
        <path
          d="M120 16 C132 48, 132 76, 120 96 C108 76, 108 48, 120 16 Z"
          stroke="currentColor"
          strokeWidth="1"
        />
      </g>
    ))}
  </svg>
);

const PujaServiceDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [relatedServices, setRelatedServices] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState("about-service");
  const [headerHeight, setHeaderHeight] = useState(130);
  const [sectionNavHeight, setSectionNavHeight] = useState(49);
  const [isAboutExpanded, setIsAboutExpanded] = useState(false);
  const [expandedBenefitIndex, setExpandedBenefitIndex] = useState(null);

  const sectionNavWrapperRef = useRef(null);
  const navScrollRef = useRef(null);
  const navItemRefs = useRef({});
  const scrollLockRef = useRef({ locked: false, timer: null });

  const fallbackImg = getServiceFallbackImage(slug);
  const images =
    Array.isArray(service?.images) && service.images.length > 0
      ? service.images
      : Array.isArray(service?.galleryImages) && service.galleryImages.length > 0
        ? [service.bannerImage || service.image || fallbackImg, ...service.galleryImages]
        : [service?.bannerImage || service?.image || fallbackImg].filter(Boolean);

  useEffect(() => {
    let isMounted = true;
    window.scrollTo({ top: 0, behavior: "smooth" });

    const loadServiceAndRelated = async () => {
      try {
        const data = await pujaCatalogueService.getPujaServiceBySlug(slug);
        if (!isMounted) return;

        setService(data);
        setCurrentSlide(0);
        setOpenFaqIndex(0);
        setExpandedBenefitIndex(null);
        setActiveSectionId("about-service");
        setError(null);
        setLoading(false);

        if (!data) {
          setRelatedServices([]);
          return;
        }

        const picked = [];
        const seen = new Set([data.id, data.slug].filter(Boolean));
        const collectUnique = (items) => {
          for (const item of items || []) {
            const key = item.id || item.slug;
            if (!item.slug || item.slug === slug || seen.has(key) || seen.has(item.slug)) {
              continue;
            }
            seen.add(key);
            seen.add(item.slug);
            picked.push(item);
            if (picked.length >= 3) break;
          }
        };

        if (data.category?.slug) {
          try {
            const catRes = await pujaCatalogueService.getPujaServices({
              category: data.category.slug,
              limit: 6,
            });
            collectUnique(catRes?.services);
          } catch (relErr) {
            console.warn("Could not load category-related services:", relErr);
          }
        }

        if (picked.length < 3) {
          try {
            const fallbackRes = await pujaCatalogueService.getPujaServices({ limit: 6 });
            collectUnique(fallbackRes?.services);
          } catch (relErr) {
            console.warn("Could not load related services:", relErr);
          }
        }

        if (isMounted) {
          setRelatedServices(picked.slice(0, 3));
        }
      } catch (err) {
        if (isMounted) {
          console.error("Error loading puja details:", err);
          setError("Failed to load service details. Please try again.");
          setLoading(false);
        }
      }
    };

    loadServiceAndRelated();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handlePrevSlide = (e) => {
    e?.stopPropagation();
    setCurrentSlide((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextSlide = (e) => {
    e?.stopPropagation();
    setCurrentSlide((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleBookNow = () => {
    navigate(`/yagya-puja/puja/${slug}/book`, {
      state: { service },
    });
  };

  const hasWhyPerform = Array.isArray(service?.whyPerform) && service.whyPerform.length > 0;
  const hasSignificance = Array.isArray(service?.significance) && service.significance.length > 0;
  const hasWhatsIncluded = Array.isArray(service?.whatsIncluded) && service.whatsIncluded.length > 0;
  const hasProcedure = Array.isArray(service?.procedureSteps) && service.procedureSteps.length > 0;
  const isExtendedProcedure = hasProcedure && service.procedureSteps.length > 8;
  const hasFaqs = Array.isArray(service?.faqs) && service.faqs.length > 0;
  const hasRelated = relatedServices.length > 0;

  const durationOptionsLabel =
    Array.isArray(service?.availableDurations) && service.availableDurations.length > 0
      ? service.availableDurations.join(" / ")
      : service?.duration || null;

  const modeFeatureTags = useMemo(() => {
    const mode = String(service?.rawAvailableMode || "").toLowerCase();
    if (mode === "hybrid") return ["In-Person Sanctuary", "Remote Sankalpa"];
    if (mode === "in_person" || mode === "offline") return ["In-Person Attendance"];
    if (mode === "remote" || mode === "online") return ["Remote Sankalpa"];
    return [];
  }, [service?.rawAvailableMode]);

  const whenWhereCards = service
    ? [
      (service.location || service.locationType) && {
        key: "venue",
        icon: Landmark,
        badge: service.locationType || "Sacred Venue",
        heading: "Sanctified Venue",
        highlight: service.location || service.locationType,
        image: service.isKashiAvailable ? pujaKashiImg : pujaDevotionalAltarImg,
        description: service.isKashiAvailable
          ? "Can be arranged in Kashi along sacred Ganga ghats or consecrated Vedic mandirs."
          : "Conducted in consecrated Vedic shrines and traditional mandirs.",
        tags: [
          service.isKashiAvailable ? "Kashi Sanctuary Option" : null,
          service.location && service.locationType && service.location !== service.locationType
            ? service.locationType
            : null,
        ].filter(Boolean),
      },
      service.availableMode && {
        key: "mode",
        icon: Calendar,
        badge: "Participation Mode",
        heading: "Participation Options",
        highlight: service.availableMode,
        image: pujaFamilyImg,
        description: getParticipationDescription(service.rawAvailableMode),
        tags: modeFeatureTags,
      },
      durationOptionsLabel && {
        key: "duration",
        icon: Clock,
        badge: "Ritual Timing",
        heading: "Ceremony Duration",
        highlight: durationOptionsLabel,
        image: pujaPanditImg,
        description:
          "Includes altar preparation, Gotra Sankalpa recitation, Vedic mantra offerings, and concluding Aarti.",
        tags: Array.isArray(service.availableDurations)
          ? service.availableDurations.slice(0, 3)
          : [],
      },
    ].filter(Boolean)
    : [];

  const hasWhenWhere = whenWhereCards.length > 0;

  const navSections = useMemo(
    () =>
      [
        { id: "about-service", label: "About the Ceremony" },
        hasWhyPerform && { id: "why-perform", label: "Why Perform This Puja?" },
        hasSignificance && { id: "spiritual-significance", label: "Spiritual Significance" },
        hasWhatsIncluded && { id: "whats-included", label: "What's Included in Your Service" },
        hasProcedure && { id: "how-performed", label: "How the Puja Is Performed" },
        hasWhenWhere && { id: "service-when-where", label: "When and Where" },
        hasFaqs && { id: "service-faqs", label: "Frequently Asked Questions" },
        hasRelated && { id: "related-services", label: "Related Puja Services" },
      ].filter(Boolean),
    [
      hasWhyPerform,
      hasSignificance,
      hasWhatsIncluded,
      hasProcedure,
      hasWhenWhere,
      hasFaqs,
      hasRelated,
    ]
  );

  // Track sticky main navbar & section-nav heights dynamically across breakpoints
  useEffect(() => {
    const updateHeights = () => {
      const headerEl = document.querySelector("header");
      if (headerEl) {
        setHeaderHeight(Math.round(headerEl.getBoundingClientRect().height));
      }
      if (sectionNavWrapperRef.current) {
        setSectionNavHeight(
          Math.round(sectionNavWrapperRef.current.getBoundingClientRect().height)
        );
      }
    };

    updateHeights();

    const headerEl = document.querySelector("header");
    let observer = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateHeights);
      if (headerEl) observer.observe(headerEl);
      if (sectionNavWrapperRef.current) observer.observe(sectionNavWrapperRef.current);
    }
    window.addEventListener("resize", updateHeights, { passive: true });

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", updateHeights);
    };
  }, [service, navSections.length]);

  // Keep active horizontal nav button visible without causing vertical page jump
  useEffect(() => {
    const container = navScrollRef.current;
    const activeBtn = navItemRefs.current[activeSectionId];
    if (!container || !activeBtn) return;

    const targetLeft =
      activeBtn.offsetLeft - container.clientWidth / 2 + activeBtn.offsetWidth / 2;
    const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
    const clampedLeft = Math.max(0, Math.min(targetLeft, maxScroll));

    if (Math.abs(container.scrollLeft - clampedLeft) > 4) {
      container.scrollTo({ left: clampedLeft, behavior: "smooth" });
    }
  }, [activeSectionId]);

  // Scroll-spy using IntersectionObserver + scroll position fallback for tall sections
  useEffect(() => {
    if (!service || navSections.length === 0) return;

    const totalOffset = headerHeight + sectionNavHeight + 28;
    let rafId = null;

    const syncActiveSectionFromViewport = () => {
      if (scrollLockRef.current.locked) return;

      let currentId = navSections[0].id;
      for (const sec of navSections) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= totalOffset) {
          currentId = sec.id;
        }
      }

      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        currentId = navSections[navSections.length - 1].id;
      }

      setActiveSectionId((prev) => (prev === currentId ? prev : currentId));
    };

    const scheduleSync = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        syncActiveSectionFromViewport();
      });
    };

    let io = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(scheduleSync, {
        rootMargin: `-${totalOffset}px 0px -40% 0px`,
        threshold: [0, 0.1],
      });
      for (const sec of navSections) {
        const el = document.getElementById(sec.id);
        if (el) io.observe(el);
      }
    }

    window.addEventListener("scroll", scheduleSync, { passive: true });
    syncActiveSectionFromViewport();

    return () => {
      if (io) io.disconnect();
      window.removeEventListener("scroll", scheduleSync);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [service, navSections, headerHeight, sectionNavHeight]);

  useEffect(() => {
    const scrollLock = scrollLockRef.current;
    return () => {
      if (scrollLock.timer) {
        clearTimeout(scrollLock.timer);
      }
    };
  }, []);

  const handleSelectSection = useCallback(
    (sectionId) => {
      const targetEl = document.getElementById(sectionId);
      if (!targetEl) return;

      setActiveSectionId(sectionId);
      scrollLockRef.current.locked = true;
      if (scrollLockRef.current.timer) {
        clearTimeout(scrollLockRef.current.timer);
      }
      scrollLockRef.current.timer = setTimeout(() => {
        scrollLockRef.current.locked = false;
      }, 700);

      const offset = headerHeight + sectionNavHeight + 12;
      const top = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - offset);
      window.scrollTo({ top, behavior: "smooth" });
    },
    [headerHeight, sectionNavHeight]
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-veda-background p-6 text-center">
        <div className="space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-veda-surface-tint text-veda-primary animate-spin">
            <Sparkles size={20} />
          </div>
          <h3 className="font-serif text-[20px] font-semibold text-veda-text">
            Loading Sacred Puja Ceremony...
          </h3>
          <p className="text-[13.5px] text-veda-muted">Retrieving verified Vedic ritual details.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-veda-background p-6 text-center">
        <div className="max-w-[440px]">
          <h2 className="font-serif text-[24px] font-bold text-veda-text">
            Unable to Load Service Details
          </h2>
          <p className="mt-2 text-[14px] text-veda-muted">{error}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="cursor-pointer rounded-full bg-veda-primary px-6 py-2.5 text-[13px] font-bold text-veda-text hover:bg-veda-primary-hover"
            >
              Retry
            </button>
            <Link
              to="/yagya-puja/puja"
              className="rounded-full border border-veda-border bg-veda-surface px-6 py-2.5 text-[13px] font-bold text-veda-muted hover:border-veda-primary hover:bg-veda-surface-tint"
            >
              Browse Catalogue
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-veda-background p-6 text-center">
        <div>
          <h2 className="font-serif text-[28px] font-bold text-veda-text">
            Service Not Found
          </h2>
          <p className="mt-2 text-[14px] text-veda-muted">
            The requested Vedic Puja service is currently not available in our catalogue.
          </p>
          <Link
            to="/yagya-puja/puja"
            className="mt-5 inline-block rounded-full bg-veda-primary px-6 py-2.5 text-[13px] font-bold text-veda-text hover:bg-veda-primary-hover"
          >
            Browse All Puja Services
          </Link>
        </div>
      </div>
    );
  }

  const normalizedShortDesc = stripHtmlToPlainText(service.shortDescription);
  const normalizedFullDesc = stripHtmlToPlainText(service.fullDescription);
  const heroSummary = normalizedShortDesc || stripHtmlToPlainText(service.fullDescription);
  const showRichFullDescription = Boolean(
    service.fullDescription &&
    normalizedFullDesc &&
    normalizedFullDesc !== normalizedShortDesc
  );

  const showTagline = Boolean(
    service.tagline &&
    service.tagline.trim().toLowerCase() !== String(service.name || "").trim().toLowerCase()
  );

  const stickyScrollMargin = headerHeight + sectionNavHeight + 16;

  const visibleSections = [
    "about",
    hasWhyPerform && "whyPerform",
    hasSignificance && "significance",
    hasWhatsIncluded && "whatsIncluded",
    hasProcedure && "procedure",
    hasWhenWhere && "whenWhere",
    hasFaqs && "faqs",
    hasRelated && "related",
    "finalCta",
  ].filter(Boolean);

  const sectionBg = Object.fromEntries(
    visibleSections.map((key, idx) => [
      key,
      idx % 2 === 0 ? "bg-veda-surface-tint/45" : "bg-veda-background",
    ])
  );

  const safeSlideIndex = currentSlide < images.length ? currentSlide : 0;
  const heroLocationLabel = service.location || service.locationType || null;
  const socialProof = extractHeroSocialProof(service);

  return (
    <div className="veda-puja-scope min-h-screen bg-veda-background text-veda-text">
      <PublicSEO service={service} serviceType="puja" />

      {/* =========================================================
          1. HERO SECTION (SPLIT GALLERY + KEY DETAILS & CTA)
      ========================================================== */}
      <section className="relative border-b border-veda-border bg-gradient-to-b from-veda-surface-tint/45 via-veda-background to-veda-background px-4 py-6 sm:px-6 sm:py-9 lg:px-8 lg:py-12">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid items-center gap-7 md:grid-cols-12 md:gap-8 lg:gap-12">
            {/* Left Column: Framed Ceremony Image Gallery */}
            <div className="md:col-span-6">
              <div className="group relative overflow-hidden rounded-[26px] border border-veda-border bg-veda-surface p-2 shadow-[0_14px_40px_rgba(80,60,30,0.08)]">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-[#1f160f]">
                  <img
                    src={images[safeSlideIndex] || service.image || fallbackImg}
                    alt={`${service.name} - view ${safeSlideIndex + 1}`}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = fallbackImg;
                    }}
                    className="h-full w-full object-cover object-center transition-all duration-500"
                    loading="eager"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1b120a]/65 via-transparent to-black/15" />

                  {service.isFeatured && (
                    <div className="absolute left-3.5 top-3.5 z-10 sm:left-4 sm:top-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#1c130b]/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-veda-secondary backdrop-blur-md">
                        <Sparkles size={11} className="text-veda-primary" />
                        Featured
                      </span>
                    </div>
                  )}

                  <div className="absolute right-3.5 top-3.5 z-10 sm:right-4 sm:top-4">
                    <WishlistHeartButton
                      itemType="puja"
                      itemId={service.id}
                      slug={service.slug}
                      name={service.name}
                    />
                  </div>

                  {heroLocationLabel && (
                    <div
                      className={`pointer-events-none absolute bottom-3.5 left-3.5 z-10 sm:bottom-4 sm:left-4 ${images.length > 1 ? "max-w-[66%] sm:max-w-[70%]" : "max-w-[85%]"
                        }`}
                    >
                      <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 text-[11.5px] font-medium text-[#f5e8d2] backdrop-blur-sm">
                        <MapPin size={13} className="shrink-0 text-veda-primary" />
                        <span className="truncate">{heroLocationLabel}</span>
                      </span>
                    </div>
                  )}

                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrevSlide}
                        aria-label="Previous image"
                        className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextSlide}
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                      >
                        <ChevronRight size={18} />
                      </button>

                      <div className="absolute bottom-3.5 right-3.5 z-10 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1.5 backdrop-blur-sm sm:bottom-4 sm:right-4">
                        {images.map((imgSrc, idx) => (
                          <button
                            key={`${imgSrc}-${idx}`}
                            type="button"
                            onClick={() => setCurrentSlide(idx)}
                            aria-label={`View image ${idx + 1}`}
                            aria-current={idx === safeSlideIndex ? "true" : undefined}
                            className={`h-1.5 cursor-pointer rounded-full transition-all focus:outline-none focus-visible:ring-1 focus-visible:ring-veda-focus ${idx === safeSlideIndex
                              ? "w-4 bg-veda-primary"
                              : "w-1.5 bg-white/60 hover:bg-white"
                              }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Ceremony Overview, Social Proof & Primary CTA */}
            <div className="space-y-4 md:col-span-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-veda-primary/35 bg-veda-surface-tint px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.2em] text-veda-primary-hover">
                  <Sparkles size={11} className="shrink-0 text-veda-primary" />
                  <span>{service.eyebrow || service.category?.name || "VEDIC PUJA SERVICE"}</span>
                </span>
              </div>

              <h1 className="font-serif text-[28px] font-bold leading-[1.15] tracking-[-0.015em] text-veda-text md:text-[32px] lg:text-[38px] xl:text-[40px]">
                {service.name}
              </h1>

              {showTagline && (
                <p className="font-serif text-[15.5px] italic leading-snug text-veda-warning sm:text-[17px]">
                  {service.tagline}
                </p>
              )}

              {heroSummary && (
                <p className="text-[14.5px] leading-relaxed text-veda-muted line-clamp-3 sm:line-clamp-4">
                  {heroSummary}
                </p>
              )}

              {/* Concise Metadata Chips (shown only when data is available) */}
              {(service.category?.name || service.duration || heroLocationLabel || service.deity) && (
                <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                  {service.category?.slug && service.category?.name ? (
                    <Link
                      to={`/yagya-puja/puja/category/${service.category.slug}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2 text-[13px] font-semibold text-veda-text shadow-2xs transition-colors hover:border-veda-primary hover:bg-veda-surface-tint"
                    >
                      <Sparkles size={14} className="shrink-0 text-veda-primary" />
                      <span>{service.category.name}</span>
                    </Link>
                  ) : service.category?.name ? (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2 text-[13px] font-semibold text-veda-text shadow-2xs">
                      <Sparkles size={14} className="shrink-0 text-veda-primary" />
                      <span>{service.category.name}</span>
                    </div>
                  ) : null}

                  {service.duration && (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2 text-[13px] font-semibold text-veda-text shadow-2xs">
                      <Clock size={14} className="shrink-0 text-veda-primary" />
                      <span>{service.duration}</span>
                    </div>
                  )}

                  {heroLocationLabel && (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2 text-[13px] font-semibold text-veda-text shadow-2xs">
                      <MapPin size={14} className="shrink-0 text-veda-primary" />
                      <span>{heroLocationLabel}</span>
                    </div>
                  )}

                  {service.deity && (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2 text-[13px] font-semibold text-veda-text shadow-2xs">
                      <Sun size={14} className="shrink-0 text-veda-primary" />
                      <span>{service.deity}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Compact Social Proof Row (rendered only from verified Regular Puja API fields) */}
              {socialProof.hasAny && (
                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5 pt-0.5 text-[13.5px] text-veda-muted">
                  {(socialProof.rating || socialProof.reviewCount) && (
                    <div className="inline-flex items-center gap-1.5">
                      {socialProof.rating && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-veda-border bg-veda-surface-tint px-2 py-0.5 text-[12.5px] font-bold text-veda-warning shadow-2xs">
                          <Star
                            size={12}
                            className="fill-[var(--veda-primary)] text-veda-primary"
                          />
                          <span>{socialProof.rating}</span>
                        </span>
                      )}
                      {socialProof.rating && socialProof.reviewCount && (
                        <span className="text-veda-border">|</span>
                      )}
                      {socialProof.reviewCount && (
                        <span className="font-semibold text-veda-text">
                          {socialProof.reviewCount}{" "}
                          {Number(socialProof.reviewCount) === 1 ? "Review" : "Reviews"}
                        </span>
                      )}
                    </div>
                  )}

                  {(socialProof.rating || socialProof.reviewCount) &&
                    (socialProof.avatars.length > 0 || socialProof.bookedCount) && (
                      <span className="hidden text-veda-border sm:inline">•</span>
                    )}

                  {(socialProof.avatars.length > 0 || socialProof.bookedCount) && (
                    <div className="flex items-center gap-2.5 text-veda-muted">
                      {socialProof.avatars.length > 0 && (
                        <div className="flex -space-x-2" aria-hidden="true">
                          {socialProof.avatars.map((avatar) => (
                            <HeroSocialAvatar key={avatar.id} avatar={avatar} />
                          ))}
                        </div>
                      )}
                      {socialProof.bookedCount && (
                        <span className="text-[13px] font-medium text-veda-muted">
                          <strong className="font-bold text-veda-text">
                            {socialProof.bookedCount}
                          </strong>{" "}
                          already booked this puja
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Price & Primary Booking CTA */}
              <div className="mt-2 flex flex-col items-stretch justify-between gap-4 border-t border-veda-border pt-5 sm:flex-row sm:flex-wrap sm:items-center">
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-veda-muted">
                    Starting Dakshina
                  </span>
                  <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                    <span className="font-serif text-[30px] font-bold leading-none text-veda-text sm:text-[34px]">
                      {service.formattedPrice}
                    </span>
                    <span className="text-[12px] font-medium text-veda-muted">
                      Incl. Samagri & Gotra Sankalp
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleBookNow}
                  className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-veda-primary px-7 py-3.5 text-[14.5px] font-bold text-veda-text shadow-[0_10px_24px_rgba(252,163,18,0.28)] transition hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus sm:w-auto"
                >
                  <span>Book This Puja</span>
                  <ArrowRight
                    size={17}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          STICKY HORIZONTAL SECTION NAVIGATION BAR
      ========================================================== */}
      {navSections.length > 0 && (
        <div
          ref={sectionNavWrapperRef}
          style={{ top: `${headerHeight}px` }}
          className="sticky z-40 border-b border-veda-border bg-veda-background/95 backdrop-blur-md shadow-[0_2px_10px_rgba(43,36,29,0.04)]"
        >
          <nav
            ref={navScrollRef}
            aria-label="Puja ceremony sections"
            className="veda-no-scrollbar mx-auto flex max-w-[1200px] flex-nowrap items-center gap-4 overflow-x-auto px-4 sm:gap-6 sm:px-6 lg:px-8"
          >
            {navSections.map((sec) => {
              const isActive = activeSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  ref={(el) => {
                    if (el) navItemRefs.current[sec.id] = el;
                  }}
                  type="button"
                  onClick={() => handleSelectSection(sec.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative shrink-0 cursor-pointer whitespace-nowrap border-b-[2.5px] py-3.5 text-[13px] transition-colors focus:outline-none focus-visible:text-veda-primary-hover ${isActive
                    ? "border-veda-primary font-bold text-veda-text"
                    : "border-transparent font-medium text-veda-muted hover:text-veda-text"
                    }`}
                >
                  {sec.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}



      {/* =========================================================
    2. ABOUT THE CEREMONY
========================================================== */}

      <section
        id="about-service"
        style={{ scrollMarginTop: `${stickyScrollMargin}px` }}
        className="border-b border-veda-border bg-veda-surface-tint px-4 py-12 sm:px-6 sm:py-14 lg:px-8"
      >
        <div className="mx-auto max-w-[1100px]">
          {/* Section Heading */}
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight sm:text-[34px]">
              <span className="text-veda-text">About </span>
              <span className="bg-gradient-to-r from-[#FCA312] to-[#D99A32] bg-clip-text text-transparent">
                the Ceremony
              </span>
            </h2>

            <div className="mx-auto mt-4 h-[2px] w-14 rounded-full bg-veda-primary" />
          </div>

          {/* Description */}
          <div className="mx-auto mt-8 max-w-[900px]">
            <div
              className={`relative overflow-hidden transition-all duration-300 ${isAboutExpanded ? "max-h-none" : "max-h-[190px]"
                }`}
            >
              {showRichFullDescription ? (
                <RitualRichTextDescription content={service.fullDescription} />
              ) : (
                <p className="text-[14.5px] leading-8 text-veda-muted sm:text-[16px]">
                  Conducted in accordance with traditional Vedic injunctions, this ceremony is
                  officiated with authentic mantra recitation, pure samagri, and personalized
                  Gotra Sankalpa for your family.
                </p>
              )}

              {/* Fade matches the existing section background */}
              {!isAboutExpanded && showRichFullDescription && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 h-12 w-full bg-gradient-to-t from-veda-surface-tint via-veda-surface-tint/70 to-transparent"
                />
              )}
            </div>

            {/* See More / See Less */}
            {showRichFullDescription && (
              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={() => setIsAboutExpanded((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-veda-primary-hover transition-colors hover:bg-veda-primary/10"
                  aria-expanded={isAboutExpanded}
                >
                  {isAboutExpanded ? "See Less" : "See More"}
                  <span
                    className={`transition-transform duration-300 ${isAboutExpanded ? "rotate-180" : ""
                      }`}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>


      {/* =========================================================
    3. WHY PERFORM THIS PUJA?
========================================================== */}

      {service && (() => {
        // Always display exactly 4 cards.
        // Backend benefits take priority, followed by fallback cards.
        const actualBenefits = Array.isArray(service?.whyPerform)
          ? service.whyPerform
            .filter((benefit) => benefit && typeof benefit === "object")
            .slice(0, 4)
          : [];

        const fallbackBenefits = [
          {
            title: "Spiritual Wellbeing",
            description:
              "A sacred opportunity to connect with traditional Vedic practices and devotional intentions.",
            badgeLabel: "Spiritual Growth",
            isFallback: true,
          },
          {
            title: "Inner Peace & Harmony",
            description:
              "A devotional observance centered on peace, positivity, and inner harmony.",
            badgeLabel: "Inner Harmony",
            isFallback: true,
          },
          {
            title: "Positive Intentions",
            description:
              "A traditional way to express gratitude, devotion, and personal sankalp.",
            badgeLabel: "Sacred Intentions",
            isFallback: true,
          },
          {
            title: "Traditional Blessings",
            description:
              "Participate in a meaningful ceremony rooted in established Vedic traditions.",
            badgeLabel: "Vedic Tradition",
            isFallback: true,
          },
        ];

        // Fill only the remaining positions with fallback cards.
        const missingCount = Math.max(0, 4 - actualBenefits.length);

        const usedBenefitImages = new Set();

        const benefitCards = [
          ...actualBenefits.map((benefit) => ({
            benefit,
            badgeLabel: getBenefitBadgeLabel(benefit, service),
            imageSrc: pickBenefitVisualImage(benefit, usedBenefitImages),
            extra: extractBenefitExtraDetails(benefit),
            isFallback: false,
          })),

          ...fallbackBenefits.slice(0, missingCount).map((benefit) => ({
            benefit,
            badgeLabel: benefit.badgeLabel,
            imageSrc: fallbackImg,
            extra: { hasExtra: false, detailText: "", detailPoints: [] },
            isFallback: true,
          })),
        ];

        return (
          <section
            id="why-perform"
            style={{ scrollMarginTop: `${stickyScrollMargin}px` }}
            className="relative overflow-hidden border-b border-veda-border bg-[#fffff] from-veda-surface-tint via-[#FFFBF2] to-veda-surface-tint/70 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
          >
            {/* Decorative mandala motifs */}
            <DecorativeMandala className="pointer-events-none absolute -left-24 -top-20 h-64 w-64 select-none text-veda-primary opacity-[0.07] sm:h-80 sm:w-80" />

            <DecorativeMandala className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 select-none text-veda-warning opacity-[0.06] sm:h-80 sm:w-80" />

            <div className="relative mx-auto max-w-[1200px]">
              {/* Section Heading */}
              <div className="mx-auto mb-10 max-w-[660px] text-center">
                <h2 className="mt-1.5 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px]">
                  Why Perform{" "}
                  <span className="text-veda-primary">
                    This Puja?
                  </span>
                </h2>

                <p className="mx-auto mt-2.5 max-w-[540px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
                  Sacred intentions, spiritual harmony, and traditional blessings
                  cultivated through this Vedic observance.
                </p>

                <div className="mx-auto mt-4 h-[2px] w-14 rounded-full bg-veda-primary" />
              </div>

              {/* Benefit Cards: Maximum 4 */}
              <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {benefitCards.map(
                  ({ benefit, badgeLabel, imageSrc, extra, isFallback }, idx) => {
                    const isExpanded = expandedBenefitIndex === idx;

                    return (
                      <article
                        key={`${benefit.title}-${idx}`}
                        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-veda-border bg-veda-surface shadow-[0_6px_22px_rgba(43,36,29,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary hover:shadow-[0_14px_30px_rgba(252,163,18,0.12)]"
                      >
                        {/* Card Image */}
                        <div className="p-2.5 pb-0">
                          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-veda-surface-tint">
                            <img
                              src={imageSrc || fallbackImg}
                              alt={
                                benefit.title ||
                                `${service.name} benefit ${idx + 1}`
                              }
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = fallbackImg;
                              }}
                              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                              loading="lazy"
                            />

                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent" />
                          </div>
                        </div>

                        {/* Card Content */}
                        <div className="flex flex-1 flex-col p-4 pt-3.5 sm:p-5 sm:pt-4">
                          <span className="inline-flex w-fit items-center gap-1 rounded-full border border-veda-primary/30 bg-veda-surface-tint px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-veda-primary-hover">
                            <Sparkles
                              size={10}
                              className="shrink-0 text-veda-primary"
                            />
                            <span>{badgeLabel}</span>
                          </span>

                          <h3 className="mt-2.5 font-serif text-[18px] font-bold leading-snug text-veda-text">
                            {benefit.title}
                          </h3>

                          {benefit.description && (
                            <p className="mt-1.5 text-[13.5px] leading-relaxed text-veda-muted">
                              {benefit.description}
                            </p>
                          )}

                          {/* Learn More: Only for actual backend benefits */}
                          {!isFallback && extra.hasExtra && (
                            <div className="mt-auto pt-4">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedBenefitIndex((prev) =>
                                    prev === idx ? null : idx
                                  )
                                }
                                aria-expanded={isExpanded}
                                className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-bold text-veda-primary-hover transition-colors hover:text-veda-text focus:outline-none focus-visible:underline"
                              >
                                <span>
                                  {isExpanded ? "Show Less" : "Learn More"}
                                </span>

                                <ArrowRight
                                  size={14}
                                  className={`transition-transform duration-200 ${isExpanded
                                    ? "rotate-90"
                                    : "group-hover:translate-x-0.5"
                                    }`}
                                />
                              </button>

                              {isExpanded && (
                                <div className="mt-3 rounded-xl border border-veda-border/80 bg-veda-surface-tint/65 p-3 text-[12.5px] leading-relaxed text-veda-muted">
                                  {extra.detailText && (
                                    <p>{extra.detailText}</p>
                                  )}

                                  {extra.detailPoints.length > 0 && (
                                    <ul className="mt-1.5 list-disc space-y-1 pl-4">
                                      {extra.detailPoints.map((pt, pIdx) => (
                                        <li key={pIdx}>{pt}</li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  }
                )}
              </div>
            </div>
          </section>
        );
      })()}


      {/* =========================================================
    4. SPIRITUAL SIGNIFICANCE
========================================================= */}

      {(() => {
        const featuredImg = pickSignificanceFeaturedImage(service, fallbackImg);

        // Always show exactly 3 cards on the right.
        const actualCards = (Array.isArray(service.significance)
          ? service.significance
          : []
        )
          .slice(0, 3)
          .map((item, idx) => ({
            ...parseSignificanceCard(item, idx, service),
            IconComponent: INSIGHT_ICONS[idx % INSIGHT_ICONS.length],
            isDummy: false,
          }));

        // Fill remaining positions with neutral fallback content.
        const dummyCards = [
          {
            title: "Traditional Ritual Practices",
            description:
              "Discover the traditional practices and devotional elements associated with this sacred ceremony.",
            tag: "VEDIC TRADITION",
          },
          {
            title: "Devotional Significance",
            description:
              "Explore the spiritual context and devotional meaning connected with this observance.",
            tag: "SPIRITUAL CONTEXT",
          },
          {
            title: "Sacred Offerings",
            description:
              "Learn about the traditional offerings and their place within the ceremony.",
            tag: "RITUAL OFFERINGS",
          },
        ];

        const remainingSlots = Math.max(0, 3 - actualCards.length);

        const finalCards = [
          ...actualCards,
          ...dummyCards.slice(0, remainingSlots).map((item, idx) => ({
            ...item,
            IconComponent:
              INSIGHT_ICONS[(actualCards.length + idx) % INSIGHT_ICONS.length],
            isDummy: true,
          })),
        ];

        return (
          <section
            id="spiritual-significance"
            style={{ scrollMarginTop: `${stickyScrollMargin}px` }}
            className="relative overflow-hidden border-b border-veda-border bg-veda-surface-tint from-veda-background via-veda-surface-tint/40 to-veda-background px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
          >
            {/* Decorative background */}
            <DecorativeMandala className="pointer-events-none absolute -right-24 -top-20 h-64 w-64 select-none text-veda-primary opacity-[0.06] sm:h-80 sm:w-80" />
            <DecorativeMandala className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 select-none text-veda-warning opacity-[0.05] sm:h-80 sm:w-80" />

            <div className="relative mx-auto max-w-[1240px]">

              {/* Section Heading */}
              <div className="mx-auto mb-10 max-w-[700px] text-center sm:mb-12">

                <h2 className="font-serif text-[29px] font-semibold leading-tight text-veda-text sm:text-[38px]">
                  Spiritual{" "}
                  <span className="text-veda-primary-hover">
                    Significance
                  </span>
                </h2>

                <p className="mx-auto mt-3 max-w-[550px] text-[14px] leading-relaxed text-veda-muted sm:text-[15.5px]">
                  Traditional Vedic context and sacred meaning rooted in
                  ancestral lineage prayers.
                </p>

                <div className="mx-auto mt-5 h-[2px] w-16 rounded-full bg-veda-primary" />
              </div>

              {/* Equal Two-Column Layout */}
              <div className="grid items-stretch gap-6 lg:grid-cols-2 lg:gap-8">

                {/* LEFT: Featured Image Card */}
                <div className="flex min-w-0">
                  <article className="group relative flex min-h-[420px] w-full overflow-hidden rounded-[24px] border border-veda-primary/30 bg-veda-surface p-2 shadow-[0_12px_32px_rgba(43,36,29,0.08)] sm:min-h-[500px]">

                    <div className="relative min-h-full w-full overflow-hidden rounded-[18px] bg-[#21170e]">

                      <img
                        src={featuredImg || fallbackImg}
                        alt={`${service.name} sacred ceremony`}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = fallbackImg;
                        }}
                        className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                        loading="lazy"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-[#1b120a]/95 via-[#1b120a]/25 to-transparent" />

                      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-veda-secondary backdrop-blur-sm">
                          <Sparkles size={11} />
                          {service.deity || "Vedic Tradition"}
                        </span>

                        <h3 className="mt-3 font-serif text-[24px] font-semibold leading-snug text-white sm:text-[30px]">
                          {service.name}
                        </h3>

                        {(service.tagline || heroSummary) && (
                          <p className="mt-2 max-w-[440px] text-[13px] leading-relaxed text-[#f5e8d2]/90 sm:text-[14px]">
                            {service.tagline || heroSummary}
                          </p>
                        )}

                        <div className="mt-5 h-[2px] w-12 rounded-full bg-veda-primary" />
                      </div>
                    </div>
                  </article>
                </div>

                {/* RIGHT: Exactly 3 Significance Cards */}
                <div className="flex min-w-0 flex-col gap-4">

                  {finalCards.map((card, idx) => {
                    const IconComponent = card.IconComponent;

                    return (
                      <article
                        key={`significance-${idx}`}
                        className={`group flex flex-1 items-start gap-4 rounded-2xl border p-5 transition-all duration-300 sm:gap-5 sm:p-6 ${card.isDummy
                          ? "border-dashed border-veda-border/80 bg-veda-surface/65"
                          : "border-veda-border bg-veda-surface shadow-[0_5px_18px_rgba(43,36,29,0.045)] hover:-translate-y-0.5 hover:border-veda-primary/60 hover:shadow-[0_10px_24px_rgba(252,163,18,0.09)]"
                          }`}
                      >

                        {/* Icon */}
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-veda-primary/25 bg-veda-surface-tint text-veda-primary-hover transition-colors duration-300 group-hover:bg-veda-primary/10 sm:h-12 sm:w-12">
                          <IconComponent size={19} strokeWidth={1.8} />
                        </div>

                        {/* Content */}
                        <div className="min-w-0 flex-1">

                          <div className="flex flex-wrap items-center justify-between gap-2">

                            <h3 className="font-serif text-[16px] font-semibold leading-snug text-veda-text sm:text-[18px]">
                              {card.title}
                            </h3>

                            <span className="shrink-0 rounded-full border border-veda-border bg-veda-surface-tint px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-veda-primary-hover">
                              {card.tag || "VEDIC TRADITION"}
                            </span>
                          </div>

                          {card.description && (
                            <p className="mt-2 text-[13px] leading-relaxed text-veda-muted sm:text-[14px]">
                              {card.description}
                            </p>
                          )}

                          {/* Card Number */}
                          <p className="mt-3 text-[10px] font-bold tracking-[0.18em] text-veda-primary/80">
                            SIGNIFICANCE · {String(idx + 1).padStart(2, "0")}
                          </p>

                        </div>
                      </article>
                    );
                  })}

                </div>
              </div>
            </div>
          </section>
        );
      })()}


      {/* =========================================================
    5. WHAT'S INCLUDED IN YOUR SERVICE
========================================================== */}

      {(() => {
        // Parse actual backend data and limit it to 6 cards.
        const actualInclusions = (
          Array.isArray(service.whatsIncluded)
            ? service.whatsIncluded
            : []
        )
          .slice(0, 6)
          .map((item, idx) => parseInclusionCard(item, idx));

        // Generic fallback content for empty card positions.
        const dummyInclusions = [
          {
            title: "Traditional Vedic Practices",
            description:
              "The ceremony follows traditional devotional practices associated with the ritual.",
            badge: "VEDIC TRADITION",
          },
          {
            title: "Personalized Ritual Guidance",
            description:
              "Guidance is provided to help devotees understand the traditional ceremony process.",
            badge: "RITUAL GUIDANCE",
          },
          {
            title: "Sacred Ceremony Elements",
            description:
              "Explore the traditional elements and practices associated with this sacred observance.",
            badge: "SACRED ELEMENTS",
          },
          {
            title: "Devotional Participation",
            description:
              "An opportunity to participate in the ceremony with devotion and spiritual intention.",
            badge: "DEVOTIONAL PRACTICE",
          },
          {
            title: "Traditional Offerings",
            description:
              "Learn about the traditional offerings associated with the Vedic ceremony.",
            badge: "RITUAL OFFERINGS",
          },
          {
            title: "Ceremony Guidance",
            description:
              "Understand the sequence and significance of the traditional ritual proceedings.",
            badge: "CEREMONY DETAILS",
          },
        ];

        // Fill remaining slots to always make 6 cards.
        const remainingSlots = Math.max(0, 6 - actualInclusions.length);

        const inclusionCards = [
          ...actualInclusions,
          ...dummyInclusions.slice(0, remainingSlots).map((item) => ({
            ...item,
            Icon: CheckCircle2,
            isDummy: true,
          })),
        ];

        const inclusionSubtitle =
          service.purpose && String(service.purpose).trim()
            ? String(service.purpose).trim()
            : null;

        const verifiedTrustItems = [
          service.deity && `Dedicated to ${service.deity}`,
          durationOptionsLabel && `Duration: ${durationOptionsLabel}`,
          service.availableMode && `Mode: ${service.availableMode}`,
          (service.location || service.locationType) &&
          `Venue: ${service.location || service.locationType}`,
        ].filter(Boolean);

        return (
          <section
            id="whats-included"
            style={{ scrollMarginTop: `${stickyScrollMargin}px` }}
            className="relative isolate overflow-hidden border-b border-veda-border bg-[#fffff]  px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
          >
            {/* Decorative background */}
            <DecorativeMandala className="pointer-events-none absolute -left-24 -top-20 -z-10 h-64 w-64 select-none text-veda-primary opacity-[0.06] sm:h-80 sm:w-80" />

            <DecorativeMandala className="pointer-events-none absolute -bottom-24 -right-24 -z-10 h-64 w-64 select-none text-veda-warning opacity-[0.06] sm:h-80 sm:w-80" />

            <div className="relative mx-auto max-w-[1240px]">

              {/* Section Heading */}
              <div className="mx-auto mb-10 max-w-[720px] text-center sm:mb-12">

                <h2 className="font-serif text-[29px] font-semibold leading-tight text-veda-text sm:text-[38px]">
                  What's Included in{" "}
                  <span className="text-veda-primary-hover">
                    Your Service
                  </span>
                </h2>

                {inclusionSubtitle && (
                  <p className="mx-auto mt-3 max-w-[570px] text-[14px] leading-relaxed text-veda-muted sm:text-[15.5px]">
                    {inclusionSubtitle}
                  </p>
                )}

                <div className="mx-auto mt-5 h-[2px] w-16 rounded-full bg-veda-primary" />
              </div>

              {/* Exactly 6 Cards: 3 Columns x 2 Rows */}
              <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">

                {inclusionCards.map((inc, idx) => {
                  const InclusionIcon = inc.Icon || CheckCircle2;
                  const isEmphasized = idx === 1 && !inc.isDummy;

                  return (
                    <article
                      key={`inclusion-${idx}`}
                      className={`group relative flex h-full min-h-[150px] items-start gap-4 overflow-hidden rounded-[20px] border p-5 transition-all duration-300 sm:min-h-[160px] sm:p-6 ${inc.isDummy
                        ? "border-dashed border-veda-border bg-white/75"
                        : isEmphasized
                          ? "border-veda-primary/60 bg-gradient-to-br from-white to-veda-surface-tint shadow-[0_8px_24px_rgba(252,163,18,0.09)]"
                          : "border-veda-border bg-white shadow-[0_5px_20px_rgba(43,36,29,0.045)] hover:-translate-y-1 hover:border-veda-primary/60 hover:shadow-[0_12px_28px_rgba(252,163,18,0.12)]"
                        }`}
                    >

                      {/* Subtle top accent */}
                      {!inc.isDummy && (
                        <div className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-veda-primary transition-transform duration-300 group-hover:scale-x-100" />
                      )}

                      {/* Icon */}
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-veda-primary/25 bg-veda-surface-tint text-veda-primary-hover transition-all duration-300 group-hover:border-veda-primary/50 group-hover:bg-veda-primary/10 sm:h-[52px] sm:w-[52px]">
                        <InclusionIcon size={21} strokeWidth={1.8} />
                      </div>

                      {/* Card Content */}
                      <div className="flex min-w-0 flex-1 flex-col">

                        <h3 className="font-serif text-[17px] font-semibold leading-snug text-veda-text sm:text-[18px]">
                          {inc.title}
                        </h3>

                        {inc.description && (
                          <p className="mt-2 text-[13px] leading-relaxed text-veda-muted sm:text-[13.5px]">
                            {inc.description}
                          </p>
                        )}

                        {inc.badge && (
                          <div className="mt-3">
                            <span className="inline-flex items-center rounded-full border border-veda-primary/20 bg-veda-surface-tint px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-veda-primary-hover">
                              {inc.badge}
                            </span>
                          </div>
                        )}

                      </div>
                    </article>
                  );
                })}

              </div>

              {/* Verified Service Information */}
              {verifiedTrustItems.length > 0 && (
                <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-veda-border/70 pt-7">

                  {verifiedTrustItems.map((trustLabel) => (
                    <div
                      key={trustLabel}
                      className="inline-flex items-center gap-2 text-[12px] font-medium text-veda-muted sm:text-[13px]"
                    >
                      <CheckCircle2
                        size={15}
                        className="shrink-0 text-veda-primary"
                      />

                      <span>{trustLabel}</span>
                    </div>
                  ))}

                </div>
              )}

            </div>
          </section>
        );
      })()}



      {/* =========================================================
    6. HOW THE PUJA IS PERFORMED
========================================================== */}
      {hasProcedure && (() => {
        const MAX_PROCEDURE_CARDS = 4;

        // Generic fallback cards used only when backend data has fewer than 4 steps.
        const dummyProcedureSteps = [
          {
            step: "01",
            title: "Sankalpa & Invocation",
            description:
              "The sacred ceremony begins with traditional prayers and the devotee's heartfelt Sankalpa.",
            tag: "Sacred Beginning",
            isDummy: true,
          },
          {
            step: "02",
            title: "Preparation of Sacred Offerings",
            description:
              "Traditional offerings and ritual arrangements are prepared for the sacred observance.",
            tag: "Ritual Preparation",
            isDummy: true,
          },
          {
            step: "03",
            title: "Main Puja Ritual",
            description:
              "The principal worship is performed with devotional offerings and traditional prayers.",
            tag: "Main Ceremony",
            isDummy: true,
          },
          {
            step: "04",
            title: "Aarti & Prayers",
            description:
              "The ceremony concludes with prayers and auspicious offerings.",
            tag: "Sacred Conclusion",
            isDummy: true,
          },
        ];

        // Take only the first 4 actual steps from backend.
        const actualSteps = (service.procedureSteps || []).slice(
          0,
          MAX_PROCEDURE_CARDS
        );

        // Fill remaining positions with dummy cards.
        const procedureCards = [
          ...actualSteps,
          ...dummyProcedureSteps.slice(
            0,
            MAX_PROCEDURE_CARDS - actualSteps.length
          ),
        ];

        const totalSteps = procedureCards.length;
        const desktopCols = 4;

        return (
          <section
            id="how-performed"
            style={{ scrollMarginTop: `${stickyScrollMargin}px` }}
            className="relative isolate overflow-hidden border-b border-veda-border bg-veda-surface-tint  px-4 py-14 sm:px-6 sm:py-18 lg:px-8"
          >
            {/* Decorative Background */}
            <DecorativeMandala className="pointer-events-none absolute -right-24 -top-20 -z-10 h-64 w-64 select-none text-veda-primary opacity-[0.06] sm:h-80 sm:w-80" />

            <DecorativeMandala className="pointer-events-none absolute -bottom-24 -left-24 -z-10 h-64 w-64 select-none text-veda-warning opacity-[0.05] sm:h-80 sm:w-80" />

            <div className="relative mx-auto max-w-[1200px]">

              {/* Section Heading */}
              <div className="mx-auto mb-11 max-w-[700px] text-center">

                <h2 className="font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px]">
                  How the Puja{" "}
                  <span className="text-veda-primary-hover">
                    Is Performed
                  </span>
                </h2>

                <p className="mx-auto mt-3 max-w-[550px] text-[14px] leading-relaxed text-veda-muted sm:text-[15px]">
                  Explore the traditional steps followed by experienced Vedic
                  Acharyas during this sacred observance.
                </p>

                <div className="mx-auto mt-5 flex items-center justify-center gap-1.5">
                  <span className="h-[2px] w-8 rounded-full bg-veda-primary/40" />
                  <span className="h-[3px] w-12 rounded-full bg-veda-primary" />
                  <span className="h-[2px] w-8 rounded-full bg-veda-primary/40" />
                </div>
              </div>

              {/* Procedure Cards: Always 4 Cards */}
              <div
                className={`grid items-stretch gap-5 sm:gap-6 ${getProcedureGridClass(totalSteps)}`}
              >
                {procedureCards.map((step, idx) => {
                  const isDummy = Boolean(step.isDummy);

                  const stepNum =
                    step.step || String(idx + 1).padStart(2, "0");

                  const stepImg = pickStepVisualImage(
                    step,
                    idx,
                    fallbackImg
                  );

                  const stepTag =
                    step.tag ||
                    step.phase ||
                    step.stage ||
                    step.category ||
                    null;

                  const showDesktopConnector =
                    idx < totalSteps - 1 &&
                    (idx + 1) % desktopCols !== 0;

                  return (
                    <div key={idx} className="group relative flex">

                      <article
                        className={`flex h-full w-full flex-col overflow-hidden rounded-[22px] border bg-white shadow-[0_6px_24px_rgba(43,36,29,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary/60 hover:shadow-[0_16px_34px_rgba(252,163,18,0.13)] ${isDummy
                          ? "border-dashed border-veda-border/90"
                          : "border-veda-border/80"
                          }`}
                      >

                        {/* Step Image */}
                        <div className="p-2.5 pb-0">
                          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[16px] bg-[#FFF7E8]">

                            <img
                              src={stepImg}
                              alt={
                                step.title
                                  ? `${step.title} ritual step`
                                  : `Ritual step ${stepNum}`
                              }
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = fallbackImg;
                              }}
                              className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.05]"
                              loading="lazy"
                            />

                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

                            {/* Step Number */}
                            <span className="absolute left-3 top-3 inline-flex h-9 min-w-9 items-center justify-center rounded-full border border-white/50 bg-white/95 px-2.5 font-serif text-[13px] font-bold text-veda-primary-hover shadow-md backdrop-blur-sm">
                              {stepNum}
                            </span>

                          </div>
                        </div>

                        {/* Step Content */}
                        <div className="flex flex-1 flex-col p-4 pt-4 sm:p-5">

                          {step.title && (
                            <h3 className="font-serif text-[18px] font-bold leading-snug text-veda-text transition-colors group-hover:text-veda-primary-hover">
                              {step.title}
                            </h3>
                          )}

                          {stepTag && (
                            <span className="mt-2.5 inline-flex w-fit items-center rounded-full border border-veda-primary/25 bg-[#FFF9ED] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-veda-primary-hover">
                              {stepTag}
                            </span>
                          )}

                          {step.description && (
                            <p className="mt-2.5 text-[13.5px] leading-[1.75] text-veda-muted sm:text-[14px]">
                              {step.description}
                            </p>
                          )}

                          {/* Bottom Step Label */}
                          <div className="mt-auto flex items-center gap-2 pt-4">
                            <span className="h-px flex-1 bg-veda-border/80" />

                            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-veda-primary-hover">
                              Step {idx + 1}
                            </span>
                          </div>

                        </div>
                      </article>

                      {/* Desktop Step Connector */}
                      {showDesktopConnector && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-5 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-veda-primary/35 bg-white text-veda-primary-hover shadow-sm lg:flex"
                        >
                          <ChevronRight size={16} />
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })()}



      {/* =========================================================
    7. WHEN AND WHERE
========================================================== */}
      {(() => {
        // Always display exactly 3 cards.
        // Backend cards take priority; missing slots use dummy cards.
        const MAX_CARDS = 3;

        const actualCards = Array.isArray(whenWhereCards)
          ? whenWhereCards.slice(0, MAX_CARDS)
          : [];

        const dummyCards = [
          {
            key: "dummy-venue",
            badge: "VENUE DETAILS",
            heading: "Sacred Venue",
            highlight: "Venue details to be confirmed",
            description:
              "The venue and arrangements for this sacred observance will be shared during the booking process.",
            tags: ["Venue Information"],
            image: fallbackImg,
            icon: null,
            isDummy: true,
          },
          {
            key: "dummy-participation",
            badge: "PARTICIPATION",
            heading: "Participation Options",
            highlight: "Participation details to be confirmed",
            description:
              "Further information about participation and available arrangements will be provided after booking.",
            tags: ["Participation Information"],
            image: fallbackImg,
            icon: null,
            isDummy: true,
          },
          {
            key: "dummy-scheduling",
            badge: "RITUAL TIMING",
            heading: "Ceremony Schedule",
            highlight: "Timing details to be confirmed",
            description:
              "The ceremony schedule and duration will be communicated once the booking details are finalized.",
            tags: ["Schedule Information"],
            image: fallbackImg,
            icon: null,
            isDummy: true,
          },
        ];

        const missingCount = MAX_CARDS - actualCards.length;

        const displayCards = [
          ...actualCards,
          ...dummyCards.slice(0, missingCount),
        ];

        return (
          <section
            id="service-when-where"
            style={{ scrollMarginTop: `${stickyScrollMargin}px` }}
            className="relative isolate overflow-hidden border-b border-veda-border bg-[#fffff] px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
          >
            {/* Decorative background elements */}
            <DecorativeMandala
              className="pointer-events-none absolute -left-24 -top-20 h-64 w-64 select-none text-veda-primary opacity-[0.055] sm:h-80 sm:w-80"
            />

            <DecorativeMandala
              className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 select-none text-veda-warning opacity-[0.05] sm:h-80 sm:w-80"
            />

            <div className="relative mx-auto max-w-[1200px]">
              {/* Section Heading */}
              <div className="mx-auto mb-10 max-w-[680px] text-center sm:mb-12">

                <h2 className="font-serif text-[29px] font-semibold leading-tight text-veda-text sm:text-[36px]">
                  When{" "}
                  <span className="text-veda-primary-hover">&</span>{" "}
                  <span className="text-veda-primary-hover">Where</span>
                </h2>

                <p className="mx-auto mt-3 max-w-[520px] text-[14px] leading-relaxed text-veda-muted sm:text-[15px]">
                  Explore the venue, participation options, and scheduling
                  details for your sacred ceremony.
                </p>

                <div className="mx-auto mt-5 h-[3px] w-14 rounded-full bg-veda-primary" />
              </div>

              {/* Exactly 3 Cards */}
              <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {displayCards.map((card, idx) => {
                  const CardIcon = card.icon;

                  return (
                    <article
                      key={card.key || `when-where-${idx}`}
                      className={`group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border bg-white shadow-[0_8px_26px_rgba(43,36,29,0.055)] transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary/60 hover:shadow-[0_16px_34px_rgba(252,163,18,0.12)] ${card.isDummy
                        ? "border-dashed border-veda-border/90"
                        : "border-veda-border"
                        }`}
                    >
                      {/* Image */}
                      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-veda-surface-tint">
                        <img
                          src={card.image || fallbackImg}
                          alt={card.heading || "Puja venue and scheduling"}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = fallbackImg;
                          }}
                          className={`h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04] ${card.isDummy ? "opacity-70" : ""
                            }`}
                          loading="lazy"
                        />

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

                        {card.isDummy && (
                          <span className="absolute right-3 top-3 rounded-full border border-white/50 bg-black/35 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                            Information Pending
                          </span>
                        )}
                      </div>

                      {/* Card Content */}
                      <div className="relative flex flex-1 flex-col px-5 pb-6 pt-9 sm:px-6">
                        {/* Floating Icon */}
                        <div className="absolute -top-6 left-5 flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-white bg-veda-primary text-veda-text shadow-md sm:left-6">
                          {CardIcon ? (
                            <CardIcon size={20} strokeWidth={2} />
                          ) : (
                            <span className="text-xl" aria-hidden="true">
                              {idx === 0 ? "🛕" : idx === 1 ? "🙏" : "🕒"}
                            </span>
                          )}
                        </div>

                        {/* Badge */}
                        {card.badge && (
                          <span className="inline-flex w-fit items-center rounded-full border border-veda-primary/25 bg-[#FFF8E8] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.13em] text-veda-primary-hover">
                            {card.badge}
                          </span>
                        )}

                        {/* Heading */}
                        <h3 className="mt-3 font-serif text-[20px] font-semibold leading-snug text-veda-text">
                          {card.heading}
                        </h3>

                        {/* Highlight */}
                        {card.highlight && (
                          <p className="mt-2 text-[13.5px] font-bold leading-relaxed text-veda-primary-hover">
                            {card.highlight}
                          </p>
                        )}

                        {/* Description */}
                        {card.description && (
                          <p className="mt-2 text-[13.5px] leading-[1.75] text-veda-muted">
                            {card.description}
                          </p>
                        )}

                        {/* Tags */}
                        {Array.isArray(card.tags) && card.tags.length > 0 && (
                          <div className="mt-auto flex flex-wrap gap-2 pt-5">
                            {card.tags.map((tag, tagIdx) => (
                              <span
                                key={`${card.key}-${tagIdx}`}
                                className="inline-flex items-center rounded-full border border-veda-border bg-[#FFFBF2] px-3 py-1 text-[11px] font-medium text-veda-muted"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })()}

      {/* =========================================================
          8. FREQUENTLY ASKED QUESTIONS
      ========================================================== */}
      {hasFaqs && (
        <section
          id="service-faqs"
          style={{ scrollMarginTop: `${stickyScrollMargin}px` }}
          className="relative overflow-hidden border-b border-veda-border bg-veda-surface-tint px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
        >
          <DecorativeMandala className="pointer-events-none absolute -right-24 -top-20 h-64 w-64 select-none text-veda-primary opacity-[0.06] sm:h-80 sm:w-80" />
          <DecorativeMandala className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 select-none text-veda-warning opacity-[0.05] sm:h-80 sm:w-80" />

          <div className="relative mx-auto max-w-[1140px]">
            <div className="mx-auto mb-10 max-w-[680px] text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-veda-primary-hover">
                Common Questions
              </p>
              <h2 className="mt-1.5 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px]">
                Frequently Asked Questions
              </h2>
              <div className="mx-auto mt-4 h-[2px] w-14 rounded-full bg-veda-primary" />
            </div>

            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
              {service.faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                const panelId = `puja-faq-panel-${idx}`;
                const buttonId = `puja-faq-button-${idx}`;
                return (
                  <div
                    key={idx}
                    className={`overflow-hidden rounded-[20px] border bg-veda-surface transition-all duration-200 ${isOpen
                      ? "border-veda-primary shadow-[0_10px_26px_rgba(252,163,18,0.12)]"
                      : "border-veda-border shadow-[0_4px_14px_rgba(43,36,29,0.04)] hover:border-veda-primary/60"
                      }`}
                  >
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-veda-surface-tint/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus sm:px-6 sm:py-5"
                    >
                      <span className="font-serif text-[16.5px] font-bold leading-snug text-veda-text sm:text-[17.5px]">
                        {faq.question}
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-primary-hover">
                        <ChevronDown
                          size={16}
                          className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                            }`}
                        />
                      </span>
                    </button>
                    {isOpen && faq.answer && (
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        className="veda-faq-answer border-t border-veda-border/70 bg-veda-surface-tint/35 px-5 py-4 text-[14px] leading-relaxed text-veda-muted sm:px-6 sm:py-5"
                      >
                        <RitualRichTextDescription content={faq.answer} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}


      {/* =========================================================
    9. RELATED PUJA SERVICES
========================================================== */}
      {hasRelated && (
        <section
          id="related-services"
          style={{ scrollMarginTop: `${stickyScrollMargin}px` }}
          className={`relative isolate overflow-hidden border-b border-veda-border ${sectionBg.related
            } px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
        >
          {/* Subtle decorative background */}
          <DecorativeMandala
            className="pointer-events-none absolute -left-24 -top-20 h-64 w-64 select-none text-veda-primary opacity-[0.045] sm:h-80 sm:w-80"
          />

          <DecorativeMandala
            className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 select-none text-veda-warning opacity-[0.045] sm:h-80 sm:w-80"
          />

          <div className="relative mx-auto max-w-[1200px]">

            {/* Section Heading */}
            <div className="mx-auto mb-10 max-w-[700px] text-center sm:mb-12">

              <h2 className="font-serif text-[29px] font-semibold leading-tight text-veda-text sm:text-[36px]">
                Related{" "}
                <span className="text-veda-primary-hover">
                  Puja Services
                </span>
              </h2>

              <p className="mx-auto mt-3 max-w-[540px] text-[14px] leading-relaxed text-veda-muted sm:text-[15px]">
                Discover more sacred rituals and traditional Vedic
                ceremonies that may complement your spiritual journey.
              </p>

              <div className="mx-auto mt-5 h-[3px] w-14 rounded-full bg-veda-primary" />
            </div>

            {/* Related Service Cards */}
            <div
              className={`grid items-stretch gap-5 sm:gap-6 ${getRelatedGridClass(relatedServices.length)
                }`}
            >
              {relatedServices.map((rel, idx) => (
                <div
                  key={rel.id || rel.slug || idx}
                  className="min-w-0 h-full"
                >
                  <PujaServiceCard service={rel} />
                </div>
              ))}
            </div>

          </div>
        </section>
      )}



      {/* =========================================================
    10. FINAL BOOKING CTA
========================================================== */}
      <section className="bg-veda-background px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-[24px] border border-veda-primary/35 shadow-[0_18px_48px_rgba(43,36,29,0.1)] sm:rounded-[28px]">

          {/* Temple Background Image */}
          <img
            src={sacredVedicTempleBg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            loading="lazy"
          />

          {/* Reduced ivory overlay: keep the temple image visible */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FFFDF8]/65 via-[#FFF8EB]/70 to-[#FFF3DC]/75"
          />

          {/* Subtle center highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.18)_0%,transparent_75%)]"
          />

          <div className="relative mx-auto max-w-[760px] px-6 py-12 text-center sm:px-10 sm:py-16 lg:py-20">

            {/* Heading */}
            <h2 className="mt-4 font-serif text-[30px] font-bold leading-[1.15] tracking-[-0.015em] text-veda-text sm:text-[38px] lg:text-[42px]">
              Begin Your{" "}
              <span className="bg-gradient-to-r from-[#E9950B] via-[#FCA312] to-[#B45309] bg-clip-text text-transparent">
                Sacred Sankalp
              </span>
            </h2>

            {/* Description */}
            <p className="mx-auto mt-3.5 max-w-[580px] text-[15px] leading-relaxed text-[#3F352B] sm:text-[16px]">
              Book {service.name} with experienced Vedic Acharyas, traditional samagri, and personalized Gotra Sankalpa.
            </p>

            {/* Action Buttons */}
            <div className="mt-7 flex flex-col items-center justify-center gap-3.5 sm:flex-row">

              <button
                type="button"
                onClick={handleBookNow}
                className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[14.5px] font-bold text-veda-text shadow-[0_10px_24px_rgba(252,163,18,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus sm:w-auto"
              >
                <span>Book This Puja</span>
                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </button>

              <Link
                to="/yagya-puja/puja"
                className="inline-flex w-full items-center justify-center rounded-full border border-veda-border bg-white/85 px-7 py-3.5 text-[14px] font-bold text-veda-text shadow-sm backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-veda-primary hover:bg-white sm:w-auto"
              >
                Explore All Pujas
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default PujaServiceDetails;
