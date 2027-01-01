import { Routes, Route, Navigate, useParams, useLocation } from "react-router-dom";

import MainLayout from "../components/layout/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import VishalLayout from "../layouts/VishalLayout";
import YagyaPujaLayout from "../layouts/YagyaPujaLayout";

import Home from "../features/home/pages/Home";
import Consultation from "../features/consultation/pages/Consultation";
import Astrologers from "../features/astrologers/pages/Astrologers";
import AstrologerDetails from "../features/astrologers/pages/AstrologerDetails";
import VishalBhardwajDetails from "../features/astrologers/pages/VishalBhardwajDetails";
import AcharyaAnuragBhardwajDetails from "../features/astrologers/pages/AcharyaAnuragBhardwajDetails";
import VishalBooking from "../features/astrologers/pages/VishalBooking";

import Login from "../features/auth/pages/Login";
import Signup from "../features/auth/pages/Signup";

import Favorites from "../pages/Favorites";
import WishlistPage from "../features/wishlist/pages/WishlistPage";
import NotFound from "../pages/NotFound";
import LegalPolicyPage from "../pages/LegalPolicyPage";
import ContactPage from "../pages/ContactPage";
import FAQsPage from "../pages/FAQsPage";

import PujaListing from "../features/puja/pages/PujaListing";
import UpcomingPujaAll from "../features/puja/pages/UpcomingPujaAll";
import PujaDetails from "../features/puja/pages/PujaDetails";
import PujaBookingPage from "../features/puja/pages/PujaBookingPage";
import YagyaListing from "../features/yagya/pages/YagyaListing";
import YagyaDetails from "../features/yagya/pages/YagyaDetails";
import YagyaPujaLanding from "../features/yagyaPuja/pages/YagyaPujaLanding";
import PujaCatalogueListing from "../features/yagyaPuja/pages/PujaCatalogueListing";
import PujaAllCatalogueListing from "../features/yagyaPuja/pages/PujaAllCatalogueListing";
import PujaCategoryListing from "../features/yagyaPuja/pages/PujaCategoryListing";
import PujaServiceDetails from "../features/yagyaPuja/pages/PujaServiceDetails";
import RitualBookingWizard from "../features/yagyaPuja/pages/RitualBookingWizard";
import YagyaCatalogueListing from "../features/yagyaPuja/pages/YagyaCatalogueListing";
import YagyaAllCatalogueListing from "../features/yagyaPuja/pages/YagyaAllCatalogueListing";
import YagyaAllServicesListing from "../features/yagyaPuja/pages/YagyaAllServicesListing";
import YagyaCategoryListing from "../features/yagyaPuja/pages/YagyaCategoryListing";
import YagyaServiceDetails from "../features/yagyaPuja/pages/YagyaServiceDetails";
import YagyaBookingStatus from "../features/yagyaPuja/pages/YagyaBookingStatus";
import JapaCatalogueListing from "../features/yagyaPuja/pages/JapaCatalogueListing";
import JapaAllCatalogueListing from "../features/yagyaPuja/pages/JapaAllCatalogueListing";
import JapaAllServicesListing from "../features/yagyaPuja/pages/JapaAllServicesListing";
import JapaCategoryListing from "../features/yagyaPuja/pages/JapaCategoryListing";
import JapaServiceDetails from "../features/yagyaPuja/pages/JapaServiceDetails";
import JapaBookingStatus from "../features/yagyaPuja/pages/JapaBookingStatus";
import PathAllServices from "../features/yagyaPuja/pages/PathAllServices";
import PathCatalogueListing from "../features/yagyaPuja/pages/PathCatalogueListing";
import PathAllCatalogueListing from "../features/yagyaPuja/pages/PathAllCatalogueListing";
import PathCategoryListing from "../features/yagyaPuja/pages/PathCategoryListing";
import PathServiceDetails from "../features/yagyaPuja/pages/PathServiceDetails";
import PathBookingStatus from "../features/yagyaPuja/pages/PathBookingStatus";
import HomaAllServices from "../features/yagyaPuja/pages/HomaAllServices";
import HomaCatalogueListing from "../features/yagyaPuja/pages/HomaCatalogueListing";
import HomaAllCatalogueListing from "../features/yagyaPuja/pages/HomaAllCatalogueListing";
import HomaCategoryListing from "../features/yagyaPuja/pages/HomaCategoryListing";
import HomaServiceDetails from "../features/yagyaPuja/pages/HomaServiceDetails";
import HomaBookingStatus from "../features/yagyaPuja/pages/HomaBookingStatus";
import SpecialPujaLanding from "../features/yagyaPuja/pages/SpecialPujaLanding";
import SpecialPujaCategoryPage from "../features/yagyaPuja/pages/SpecialPujaCategoryPage";
import SpecialPujaServiceDetail from "../features/yagyaPuja/pages/SpecialPujaServiceDetail";

import { LibraryPage, LibraryTreePage, LibraryTopicPage } from "../library";

import CommunityLandingPage from "../features/community/pages/CommunityLandingPage";
import CommunityCreateProfilePage from "../features/community/pages/CommunityCreateProfilePage";
import CommunityProfileDetailPage from "../features/community/pages/CommunityProfileDetailPage";

import SearchPage from "../features/search/pages/SearchPage";
import AnnualAstroReportPage from "../features/astroReport/pages/AnnualAstroReportPage";
import AstroReportPaymentStatusPage from "../features/astroReport/pages/PaymentStatusPage";
import AstroReportSamplePage from "../features/astroReport/report/pages/SampleReportPage";
import AstroReportCustomerPage from "../features/astroReport/report/pages/CustomerReportPage";
import AstroReportTrackPage from "../features/astroReport/report/pages/TrackReportPage";
import { COMMUNITY_ENABLED } from "../features/community/communityConfig";
import ComingSoonGate from "../features/astrologers/components/ComingSoonGate";

const LegacyUpcomingPujaRedirect = () => {
  const { slug } = useParams();
  const { search, hash } = useLocation();
  return <Navigate to={`/yagya-puja/puja/upcoming/${slug}${search}${hash}`} replace />;
};

const LegacyUpcomingPujaBookingRedirect = () => {
  const { slug } = useParams();
  const { search, hash } = useLocation();
  return <Navigate to={`/yagya-puja/puja/upcoming/${slug}/book${search}${hash}`} replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* =====================================================
          ASTROLOGER CONSULTATION LAYOUTS & BOOKING STATUS ROUTES
      ====================================================== */}
      <Route element={<VishalLayout />}>
        <Route path="/astrologers/vishal-bhardwaj" element={<VishalBhardwajDetails />} />
        <Route path="/astrologers/vishal-bhardwaj/book-consultation" element={<VishalBooking />} />
        <Route path="/astrologers/vishal-bhardwaj/booking-status" element={<VishalBooking />} />
        <Route path="/astrologers/acharya-anurag-bhardwaj" element={<ComingSoonGate slug="acharya-anurag-bhardwaj"><AcharyaAnuragBhardwajDetails /></ComingSoonGate>} />
        <Route path="/astrologers/:slug/book-consultation" element={<ComingSoonGate><VishalBooking /></ComingSoonGate>} />
        <Route path="/astrologers/:slug/booking-status" element={<VishalBooking />} />
      </Route>

      {/* =====================================================
          DEDICATED YAGYA & PUJA EXPERIENCE
      ====================================================== */}
      <Route element={<YagyaPujaLayout />}>
        <Route path="/yagya-puja" element={<YagyaPujaLanding />} />
        <Route path="/yagya-puja/puja" element={<PujaCatalogueListing />} />
        <Route path="/yagya-puja/puja/upcoming" element={<PujaListing />} />
        <Route path="/yagya-puja/puja/upcoming/all" element={<UpcomingPujaAll />} />
        <Route path="/yagya-puja/puja/upcoming/:slug" element={<PujaDetails />} />
        <Route path="/yagya-puja/puja/upcoming/:slug/book" element={<PujaBookingPage />} />
        <Route path="/yagya-puja/puja/all" element={<PujaAllCatalogueListing />} />
        <Route path="/yagya-puja/puja/category/:categorySlug" element={<PujaCategoryListing />} />
        <Route path="/yagya-puja/puja/:slug" element={<PujaServiceDetails />} />
        <Route path="/yagya-puja/puja/:slug/book" element={<RitualBookingWizard serviceType="PUJA" />} />
        <Route path="/yagya-puja/yagya" element={<YagyaCatalogueListing />} />
        <Route path="/yagya-puja/yagya/all" element={<YagyaAllCatalogueListing />} />
        <Route path="/yagya-puja/yagya/all-services" element={<YagyaAllServicesListing />} />
        <Route path="/yagya-puja/yagya/category/:categorySlug" element={<YagyaCategoryListing />} />
        <Route path="/yagya-puja/yagya/:slug" element={<YagyaServiceDetails />} />
        <Route path="/yagya-puja/yagya/:slug/book" element={<RitualBookingWizard serviceType="YAGYA" />} />
        <Route path="/yagya-puja/yagya/:slug/booking-status" element={<YagyaBookingStatus />} />
        <Route path="/yagya-puja/japa" element={<JapaCatalogueListing />} />
        <Route path="/yagya-puja/japa/all" element={<JapaAllServicesListing />} />
        <Route path="/yagya-puja/japa/categories" element={<JapaAllCatalogueListing />} />
        <Route path="/yagya-puja/japa/category/:categorySlug" element={<JapaCategoryListing />} />
        <Route path="/yagya-puja/japa/:slug" element={<JapaServiceDetails />} />
        <Route path="/yagya-puja/japa/:slug/book" element={<RitualBookingWizard serviceType="JAPA" />} />
        <Route path="/yagya-puja/japa/:slug/booking-status" element={<JapaBookingStatus />} />
        <Route path="/yagya-puja/path" element={<PathCatalogueListing />} />
        <Route path="/yagya-puja/path/all-services" element={<PathAllServices />} />
        <Route path="/yagya-puja/path/all" element={<PathAllCatalogueListing />} />
        <Route path="/yagya-puja/path/category/:categorySlug" element={<PathCategoryListing />} />
        <Route path="/yagya-puja/path/:slug" element={<PathServiceDetails />} />
        <Route path="/yagya-puja/path/:slug/book" element={<RitualBookingWizard serviceType="PATH" />} />
        <Route path="/yagya-puja/path/:slug/booking-status" element={<PathBookingStatus />} />
        <Route path="/yagya-puja/homa" element={<HomaCatalogueListing />} />
        <Route path="/yagya-puja/homa/all-services" element={<HomaAllServices />} />
        <Route path="/yagya-puja/homa/all" element={<HomaAllCatalogueListing />} />
        <Route path="/yagya-puja/homa/category/:categorySlug" element={<HomaCategoryListing />} />
        <Route path="/yagya-puja/homa/:slug" element={<HomaServiceDetails />} />
        <Route path="/yagya-puja/homa/:slug/book" element={<RitualBookingWizard serviceType="HOMA" />} />
        <Route path="/yagya-puja/homa/:slug/booking-status" element={<HomaBookingStatus />} />
        <Route path="/yagya-puja/kashi" element={<PujaListing />} />
        <Route path="/yagya-puja/special-puja" element={<SpecialPujaLanding />} />
        <Route path="/yagya-puja/special-puja/samskar" element={<SpecialPujaCategoryPage category="samskar" />} />
        <Route path="/yagya-puja/special-puja/birthday-puja" element={<SpecialPujaCategoryPage category="birthday-puja" />} />
        <Route path="/yagya-puja/special-puja/pinda-daan" element={<SpecialPujaCategoryPage category="pinda-daan" />} />
        <Route path="/yagya-puja/special-puja/tirth-shradh" element={<SpecialPujaCategoryPage category="tirth-shradh" />} />
        <Route path="/yagya-puja/special-puja/category/:categorySlug" element={<SpecialPujaCategoryPage />} />
        <Route path="/yagya-puja/special-puja/samskar/:samskarSlug" element={<SpecialPujaServiceDetail />} />
        <Route path="/yagya-puja/special-puja/samskar/:slug/book" element={<RitualBookingWizard serviceType="PUJA" />} />
        <Route path="/yagya-puja/wishlist" element={<WishlistPage />} />
      </Route>

      {/* =====================================================
          MAIN WEBSITE
      ====================================================== */}
      {/* Astro report: full-screen viewer (no site navbar), sample + private customer link */}
      <Route path="/astro-report/sample" element={<AstroReportSamplePage />} />
      <Route path="/astro-report/report/:token" element={<AstroReportCustomerPage />} />

      <Route element={<MainLayout />}>
        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Veda Library Module */}
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/library/tree" element={<LibraryTreePage />} />
        <Route path="/veda-library/tree" element={<LibraryTreePage />} />
        <Route path="/library/:topicSlug" element={<LibraryTopicPage />} />
        <Route path="/veda-library" element={<LibraryPage />} />

        {/* Veda Structure Community Module */}
        {COMMUNITY_ENABLED ? (
          <>
            <Route path="/community" element={<CommunityLandingPage />} />
            <Route path="/community/create-profile" element={<CommunityCreateProfilePage />} />
            <Route path="/community/edit-profile" element={<CommunityCreateProfilePage isEditing={true} />} />
            <Route path="/community/edit-profile/:slug" element={<CommunityCreateProfilePage isEditing={true} />} />
            <Route path="/community/profile/:slug" element={<CommunityProfileDetailPage />} />
          </>
        ) : (
          <Route path="/community/*" element={<Navigate to="/" replace />} />
        )}

        <Route path="/book-consultation" element={<Consultation />} />

        {/* Annual Astrology Report 2027 landing page */}
        <Route path="/search" element={<SearchPage />} />
        <Route path="/astro-report" element={<AnnualAstroReportPage />} />
        <Route path="/astro-report/payment-status" element={<AstroReportPaymentStatusPage />} />
        <Route path="/astro-report/track" element={<AstroReportTrackPage />} />

        {/* Upcoming Puja Events (Backward-compatible redirects into YagyaPujaLayout) */}
        <Route path="/puja" element={<Navigate to="/yagya-puja/puja/upcoming" replace />} />
        <Route path="/puja/upcoming" element={<Navigate to="/yagya-puja/puja/upcoming" replace />} />
        <Route path="/puja/upcoming/all" element={<Navigate to="/yagya-puja/puja/upcoming/all" replace />} />
        <Route path="/puja/:slug" element={<LegacyUpcomingPujaRedirect />} />
        <Route path="/puja/:slug/book" element={<LegacyUpcomingPujaBookingRedirect />} />

        {/* Vedic Yagyas */}
        <Route path="/yagya" element={<YagyaListing />} />
        <Route path="/yagyas" element={<YagyaListing />} />
        <Route path="/vedic-yagyas" element={<YagyaListing />} />
        <Route path="/yagya/:slug" element={<YagyaDetails />} />
        <Route path="/yagyas/:slug" element={<YagyaDetails />} />
        <Route path="/vedic-yagya/:slug" element={<YagyaDetails />} />

        {/* Astrologers */}
        <Route path="/astrologers" element={<Astrologers />} />
        <Route path="/astrologers/:slug" element={<ComingSoonGate><AstrologerDetails /></ComingSoonGate>} />

        {/* Favorites & Wishlist */}
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/wishlist" element={<WishlistPage />} />

        {/* =====================================================
            LEGAL, SUPPORT & KNOWLEDGE BASE (CANONICAL + REDIRECTS)
        ====================================================== */}
        {/* Canonical Legal Policy Routes */}
        <Route path="/privacy" element={<LegalPolicyPage policyType="privacy" />} />
        <Route path="/terms" element={<LegalPolicyPage policyType="terms" />} />
        <Route path="/refund-policy" element={<LegalPolicyPage policyType="refund" />} />
        <Route path="/shipping-policy" element={<LegalPolicyPage policyType="shipping" />} />

        {/* Canonical Support & FAQ Routes */}
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faqs" element={<FAQsPage />} />

        {/* Safe Legacy Policy & Support Redirects */}
        <Route path="/privacy-policy" element={<Navigate to="/privacy" replace />} />
        <Route path="/terms-and-conditions" element={<Navigate to="/terms" replace />} />
        <Route path="/returns" element={<Navigate to="/refund-policy" replace />} />
        <Route path="/refunds" element={<Navigate to="/refund-policy" replace />} />
        <Route path="/shipping" element={<Navigate to="/shipping-policy" replace />} />
        <Route path="/faq" element={<Navigate to="/faqs" replace />} />
        <Route path="/contact-us" element={<Navigate to="/contact" replace />} />

        {/* Auth */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>

        {/* 404 Not Found */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;