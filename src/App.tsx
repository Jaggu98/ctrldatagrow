import { lazy, Suspense, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { PlanCard } from './components/PlanCard';
import { StatsStrip } from './components/StatsStrip';
import { FounderVision } from './components/FounderVision';
import { TrainersMentors } from './components/mentors/TrainersMentors';
import { TwelveWays } from './components/TwelveWays';
import { ProcessSteps } from './components/ProcessSteps';
import { StudentResources } from './components/StudentResources';
import { Gallery } from './components/Gallery';
import { CollegeTestimonials } from './components/CollegeTestimonials';
import { FaqSection } from './components/FaqSection';
import { FinalCta } from './components/FinalCta';
import { Footer } from './components/Footer';
import { PartnerModal } from './components/PartnerModal';
import { SpeakerApplicationModal } from './components/SpeakerApplicationModal';
import { CampusAmbassadorModal } from './components/CampusAmbassadorModal';
import { Expert } from './data/mockData';
import { BookingPrefill } from './data/bookingOptions';

// The admin portal is downloaded only when somebody opens it.
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((module) => ({ default: module.AdminDashboard }))
);

export function App() {
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [isSpeakerModalOpen, setIsSpeakerModalOpen] = useState(false);
  const [isAmbassadorModalOpen, setIsAmbassadorModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [selectedExpert, setSelectedExpert] = useState<Expert | null>(null);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | undefined>(undefined);

  useEffect(() => {
    const syncRouteWithModals = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();

      // Check for Admin
      if (hash === '#admin' || path === '/admin') {
        setIsAdminModalOpen(true);
      }

      // Check for Register / Resource Person
      if (
        path === '/register' ||
        path.startsWith('/register') ||
        hash === '#register' ||
        hash === '#register-speaker' ||
        hash === '#resource-person'
      ) {
        setIsSpeakerModalOpen(true);
      }
    };

    syncRouteWithModals();

    const handlePopState = () => {
      syncRouteWithModals();
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      if (!path.startsWith('/register') && hash !== '#register' && hash !== '#resource-person') {
        setIsSpeakerModalOpen(false);
      }
      if (hash !== '#admin' && path !== '/admin') {
        setIsAdminModalOpen(false);
      }
    };

    window.addEventListener('hashchange', syncRouteWithModals);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('hashchange', syncRouteWithModals);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const handleOpenPartnerModal = (expert?: Expert | null, prefill?: BookingPrefill) => {
    setSelectedExpert(expert || null);
    setBookingPrefill(prefill);
    setIsPartnerModalOpen(true);
  };

  const handleOpenSpeakerModal = () => {
    if (window.location.pathname !== '/register') {
      window.history.pushState(null, '', '/register');
    }
    setIsSpeakerModalOpen(true);
  };

  const handleCloseSpeakerModal = () => {
    setIsSpeakerModalOpen(false);
    if (window.location.pathname === '/register' || window.location.pathname.startsWith('/register')) {
      window.history.pushState(null, '', '/');
    } else if (window.location.hash === '#register' || window.location.hash === '#resource-person') {
      window.history.pushState(null, '', window.location.pathname);
    }
  };

  const handleOpenAmbassadorModal = () => {
    setIsAmbassadorModalOpen(true);
  };

  const handleSelectFormat = (formatName: string) => {
    handleOpenPartnerModal(null, { programType: formatName });
  };

  const handleCloseAdmin = () => {
    setIsAdminModalOpen(false);
    if (window.location.pathname.toLowerCase() === '/admin' || window.location.hash.toLowerCase() === '#admin') {
      window.history.pushState(null, '', '/');
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#021D41] font-sans antialiased selection:bg-[#027B6F] selection:text-white">
      {/* 1. Header and Navigation with Multi-Action Access */}
      <Navbar
        onOpenPartnerModal={() => handleOpenPartnerModal()}
        onOpenSpeakerModal={handleOpenSpeakerModal}
        onOpenAmbassadorModal={handleOpenAmbassadorModal}
      />

      <main>
        {/* 2. Hero Section with Embedded Marquee */}
        <Hero
          onOpenPartnerModal={() => handleOpenPartnerModal()}
          onOpenSpeakerModal={handleOpenSpeakerModal}
        />

        {/* 3. Campus Session Planning Card */}
        <PlanCard
          onPlanSession={(plan) => handleOpenPartnerModal(null, plan)}
        />

        {/* 4. Statistics Strip (50/50 Section Boundary Overlap) */}
        <StatsStrip />

        {/* 5. Bridging the Gap Between Classrooms and the Real World */}
        {/* <BridgingGap /> */}
        {/* 7. Brand Slide 10: Twelve Ways to Bring Industry to Campus */}

        <TwelveWays
          onSelectFormat={handleSelectFormat}
        />

        {/* 6. Brand Slide 7: A Vision to Bridge the Gap Between Classrooms and Corporates (Founder & CEO Jagadeesh Pondara) */}
        <FounderVision
          onOpenPartnerModal={() => handleOpenPartnerModal()}
        />

        {/* 7. Trainers & Mentors (hanging ID badges) */}
        <TrainersMentors />

        {/* 8. Brand Slide 11: Experiences that Go Beyond the Classroom (10 Disciplines & Filters) */}
        {/* <BeyondClassroom
          onSelectCategory={(_cat) => handleOpenPartnerModal(null, _cat)}
          onExploreExperts={handleExploreExperts}
        /> */}

        {/* 9. Simple, Seamless, Impactful (Process Steps) */}
        <ProcessSteps />

        {/* 10. Learn from Industry Leaders (Expert Directory + Weekend Speaker Enrollment Banner) */}
        {/* <ExpertDirectory
          onSelectExpert={(expert) => handleOpenPartnerModal(expert)}
          onOpenSpeakerModal={handleOpenSpeakerModal}
        /> */}

        {/* 11. Student Knowledge Hub & Micro-Priced Resources (Free Guides + ₹19 Micro-Priced Vaults + Ambassador Banner) */}
        <StudentResources
          onOpenAmbassadorModal={handleOpenAmbassadorModal}
        />

        {/* 12. Hackathon Co-Sponsorship & Corporate Talent Acquisition */}
        {/*<HackathonSponsorship
          onRequestSponsorship={() => handleOpenPartnerModal(null, { programType: 'Hackathon Mentorship & Project Evaluation' })}
        />*/}

        {/* 13. Creating Meaningful Campus Experiences */}
        {/* <ValueFeatures /> */}

        {/* 15. Brand Slide 4: Institutional Trust & Safety Standards */}
        {/*<TrustSafety />*/}

        {/* 16. Moments from Our Campus Events (Gallery) */}
        <Gallery
          onOpenPartnerModal={() => handleOpenPartnerModal()}
          onOpenSpeakerModal={handleOpenSpeakerModal}
        />

        {/* 17. What colleges say (quotes live in src/data/testimonials.ts) */}
        <CollegeTestimonials />

        {/* Insights for Colleges and Students: hidden for now. To bring it back, restore this and its import. */}
        {/* <Insights /> */}

        {/* 18. FAQ Section */}
        <FaqSection
          onContactClick={() => handleOpenPartnerModal()}
        />

        {/* 19. Final CTA Banner */}
        <FinalCta
          onOpenPartnerModal={() => handleOpenPartnerModal()}
        />
      </main>

      {/* 20. Footer with Official LinkedIn Link & Multi-Action Links */}
      <Footer
        onOpenPartnerModal={() => handleOpenPartnerModal()}
        onOpenSpeakerModal={handleOpenSpeakerModal}
        onOpenAmbassadorModal={handleOpenAmbassadorModal}
      />

      {/* Global Interactive Partner Modal (Brand Slide 12: Campus Booking Form) */}
      <PartnerModal
        isOpen={isPartnerModalOpen}
        onClose={() => setIsPartnerModalOpen(false)}
        preselectedExpert={selectedExpert}
        prefill={bookingPrefill}
      />

      {/* Brand Slide 3: Weekend Resource Person Application Modal (with mandatory LinkedIn verification notice) */}
      <SpeakerApplicationModal
        isOpen={isSpeakerModalOpen}
        onClose={handleCloseSpeakerModal}
      />

      {/* Brand Slide 2: Campus Ambassador Application Modal */}
      <CampusAmbassadorModal
        isOpen={isAmbassadorModalOpen}
        onClose={() => setIsAmbassadorModalOpen(false)}
      />

      {/* Authorized Admin Portal */}
      {isAdminModalOpen && (
        <Suspense fallback={null}>
          <AdminDashboard onClose={handleCloseAdmin} />
        </Suspense>
      )}
    </div>
  );
}

export default App;
