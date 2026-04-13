import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/hooks/useAuth';
import { ProfileProvider } from '@/contexts/ProfileContext';
import { OnboardingProvider } from '@/contexts/OnboardingContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { useIPTracking } from '@/hooks/useIPTracking';
import { Toaster as SonnerToaster } from 'sonner';
import { GlobalScoutChat } from "@/components/chat/GlobalScoutChat";
import { AccountPickerPopup } from "@/components/auth/AccountPickerPopup";
import { RouteErrorBoundary } from "@/components/errors/RouteErrorBoundary";
import { PageViewTracker } from "@/components/analytics/PageViewTracker";
import { ActiveTimeTracker } from "@/components/ActiveTimeTracker";
import { TooltipProvider } from "@/components/ui/tooltip";

const queryClient = new QueryClient();

import Index from "./pages/Index";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import ForgotPassword from "./pages/ForgotPassword";
import EnhancedAdminPanel from "./pages/EnhancedAdminPanel";
import TestAffiliate from "./pages/TestAffiliate";
import TestFounderPage from "./pages/TestFounderPage";
import TestMentorProfiles from "./pages/TestMentorProfiles";
import TestLisaSetup from "./pages/TestLisaSetup";
import AlphaLaunch from "./pages/AlphaLaunch";
import FoundingMemberBenefits from "./pages/FoundingMemberBenefits";
import PersonalAcademy from "./pages/PersonalAcademy";
import MentorAcademy from "./pages/MentorAcademy";
import Academy from "./pages/Academy";
import Pricing from "./pages/Pricing";
import Benefits from "./pages/Benefits";
import Events from "./pages/Events";
import EventRSVP from "./pages/EventRSVP";
import Sept16RSVP from "./pages/Sept16RSVP";
import FYMAccessRSVP from "./pages/FYMAccessRSVP";
import SuccessStories from "./pages/SuccessStories";
import BusinessTools from "./pages/BusinessTools";
import FYMPro from "./pages/FYMPro";
import Team from "./pages/Team";
import Mission from "./pages/Mission";
import WhyFym from "./pages/WhyFym";
import HowItWorks from "./pages/HowItWorks";
import About from "./pages/About";
import ProgressTracking from "./pages/ProgressTracking";
import Notifications from "./pages/Notifications";
import MentorProfileEdit from "./pages/MentorProfileEdit";
import MentorPublicProfile from "./pages/MentorPublicProfile";
import UserWebsite from "./pages/UserWebsite";
import MentorWebsite from "./pages/MentorWebsite";
import Sessions from "./pages/Sessions";
import AIMatching from "./pages/AIMatching";
import Browse from "./pages/Browse";
import Community from "./pages/Community";
import FinderProfileEdit from "./pages/FinderProfileEdit";
import Contact from "./pages/Contact";
import Terms from "./pages/Terms";
import TermsOfService from "./pages/TermsOfService";
import CommunityGuidelines from "./pages/CommunityGuidelines";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";
import BecomeMentor from "./pages/BecomeMentor";
import BecomeMentorApplication from "./pages/BecomeMentorApplication";
import ForFinders from "./pages/ForFinders";
import ForMentors from "./pages/ForMentors";
import MentorShowcase from "./pages/MentorShowcase";
import ForYou from "./pages/ForYou";
import MentorVerification from "./pages/MentorVerification";
import ImpactMapPage from "./pages/ImpactMapPage";
import AdminLogin from "./pages/AdminLogin";
import AdminReports from "./pages/AdminReports";
import AdminUserActions from "./pages/AdminUserActions";
import PayoutManagement from "./pages/admin/PayoutManagement";
import FYMCockpit from "./pages/admin/FYMCockpit";
import SoftwareBudget from "./pages/admin/SoftwareBudget";
import Affiliate from "./pages/Affiliate";
import FounderSignup from "./pages/FounderSignup";
import FoundingMembers from "./pages/FoundingMembers";
import CoFounders from "./pages/CoFounders";
import ProfileSetup from "./pages/ProfileSetup";
import MembershipSuccess from "./pages/MembershipSuccess";
import FoundingMemberFlow from "./pages/FoundingMemberFlow";
import ComprehensiveSignup from "./pages/ComprehensiveSignup";
import FoundingMemberRegistration from "./pages/FoundingMemberRegistration";
import FoundingMemberSuccess from "./pages/FoundingMemberSuccess";
import FoundingMemberPasswordSetup from "./pages/FoundingMemberPasswordSetup";
import FoundingMemberSetup from "./pages/FoundingMemberSetup";
import AffiliatePaymentSetup from "./pages/AffiliatePaymentSetup";
import AffiliateLinkRequest from "./pages/AffiliateLinkRequest";
import PreSignupSuccess from "@/pages/PreSignupSuccess";
import AuthCallback from "./pages/AuthCallback";
import AffiliateSignup from "./pages/AffiliateSignup";
import EnhancedSignupFlow from "@/components/sections/EnhancedSignupFlow";
import Demo from "./pages/Demo";
import Achievements from "./pages/Achievements";
import Membership from "./pages/Membership";
import GoldenCircle from "./pages/GoldenCircle";
import WhoIsGetMyselfHelp from "./pages/WhoIsGetMyselfHelp";
import StripePaymentTest from "./pages/StripePaymentTest";
import CreateKenPringleAccount from "./pages/CreateKenPringleAccount";
import EarlyAccess from "./pages/EarlyAccess";
import MentorPackage from "./pages/MentorPackage";
import MentorApplication from "./pages/MentorApplication";
import MentorApplicationStatus from "./pages/MentorApplicationStatus";
import Circles from "./pages/Circles";
import MyCircles from "./pages/MyCircles";
import Campus from "./pages/Campus";
import CircleDetail from "./pages/CircleDetail";
import CircleManagement from "./pages/CircleManagement";
import CirclePayment from "./pages/CirclePayment";
import CircleSettings from "./pages/CircleSettings";
import RequestCircle from "./pages/RequestCircle";
import CreateCircle from "./pages/CreateCircle";
import JoinCircleByCode from "./pages/JoinCircleByCode";
import FinderDashboard from "./pages/FinderDashboard";
import MentorDashboard from "./pages/MentorDashboard";
import FinderProfile from "./pages/FinderProfile";
import OnboardingMentor from "./pages/OnboardingMentor";
import OnboardingFinder from "./pages/OnboardingFinder";
import OnboardingExplainer from "./pages/OnboardingExplainer";
import OnboardingInterests from "./pages/OnboardingInterests";
import OnboardingAlmostReady from "./pages/OnboardingAlmostReady";
import MentorOnboardingNew from "./pages/MentorOnboardingNew";
import HelpFeedback from "./pages/HelpFeedback";
import MentorPublicHandle from "./pages/MentorPublicHandle";
import MentorEvents from "./pages/MentorEvents";
import EventDetailPage from "./pages/EventDetailPage";
import HomeV2 from "./pages/HomeV2";
import Explore from "./pages/Explore";
import SubscriptionSuccess from "./pages/SubscriptionSuccess";
import Toolbox from "./pages/Toolbox";
import SubscriptionManagement from "./pages/SubscriptionManagement";
import BillingHistory from "./pages/BillingHistory";
import News from "./pages/News";
import NewsPost from "./pages/NewsPost";
import { AdminProtectedRoute } from "@/components/auth/AdminProtectedRoute";
import RoleSelection from "./pages/RoleSelection";
import MessagesPage from "./pages/Messages";
import BookingsPage from "./pages/Bookings";
import AccountSettings from "./pages/AccountSettings";
import MentorWelcome from "./pages/MentorWelcome";

// Component to handle IP tracking
const IPTracker = () => {
  useIPTracking();
  return null;
};

function App() {
  return (
    <>
      <SonnerToaster richColors position="top-center" />
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ProfileProvider>
            <OnboardingProvider>
              <TooltipProvider>
                <IPTracker />
                <ActiveTimeTracker />
                <AppContent />
              </TooltipProvider>
            </OnboardingProvider>
          </ProfileProvider>
        </AuthProvider>
      </QueryClientProvider>
    </>
  );
}

const AppContent = () => {
  return (
    <Router>
      <PageViewTracker />
      <Routes>
        <Route path="/" element={<HomeV2 />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/home-v1" element={<Index />} />
        <Route path="/for-you" element={
          <ProtectedRoute>
            <ForYou />
          </ProtectedRoute>
        } />
        <Route path="/become-mentor-application" element={
          <ProtectedRoute>
            <BecomeMentorApplication />
          </ProtectedRoute>
        } />
        <Route path="/signup" element={<Signup />} />
        <Route path="/enhanced-signup" element={<Navigate to="/get-started" replace />} />
        <Route path="/affiliate-signup" element={<AffiliateSignup />} />
        <Route path="/mentor-registration" element={<Navigate to="/get-started" replace />} />
        <Route path="/founding-member-registration" element={<FoundingMemberRegistration />} />
        <Route path="/founding-member-password-setup" element={<FoundingMemberPasswordSetup />} />
        <Route path="/founding-member-setup" element={<FoundingMemberSetup />} />
        <Route path="/founding-member-success" element={<FoundingMemberSuccess />} />
        <Route path="/affiliate-payment-setup" element={
          <ProtectedRoute>
            <AffiliatePaymentSetup />
          </ProtectedRoute>
        } />
        <Route path="/affiliate-link-request" element={<AffiliateLinkRequest />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/role-selection" element={
          <ProtectedRoute>
            <RoleSelection />
          </ProtectedRoute>
        } />
        <Route path="/onboarding/mentor" element={
          <ProtectedRoute>
            <MentorOnboardingNew />
          </ProtectedRoute>
        } />
        <Route path="/onboarding/mentor-old" element={
          <ProtectedRoute>
            <OnboardingMentor />
          </ProtectedRoute>
        } />
        <Route path="/onboarding/finder" element={
          <ProtectedRoute>
            <OnboardingFinder />
        </ProtectedRoute>
        } />
        <Route path="/onboarding/interests" element={
          <ProtectedRoute>
            <OnboardingInterests />
          </ProtectedRoute>
        } />
        <Route path="/onboarding/almost-ready" element={
          <ProtectedRoute>
            <OnboardingAlmostReady />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <FinderProfileEdit />
          </ProtectedRoute>
        } />
        <Route path="/affiliate" element={
          <ProtectedRoute>
            <Affiliate />
          </ProtectedRoute>
        } />
        <Route path="/test-affiliate" element={
          <AdminProtectedRoute>
            <TestAffiliate />
          </AdminProtectedRoute>
        } />
        <Route path="/stripe-payment-test" element={
          <AdminProtectedRoute>
            <StripePaymentTest />
          </AdminProtectedRoute>
        } />
        <Route path="/create-ken-pringle" element={
          <AdminProtectedRoute>
            <CreateKenPringleAccount />
          </AdminProtectedRoute>
        } />
        <Route path="/membership-success" element={
          <ProtectedRoute>
            <MembershipSuccess />
          </ProtectedRoute>
        } />
          <Route path="/mentor/:username" element={<MentorPublicProfile />} />
          <Route path="/m/:handle" element={<MentorPublicHandle />} />
          <Route path="/site/:username" element={<UserWebsite />} />
          <Route path="/website/:username" element={<MentorWebsite />} />
          <Route path="/mentor-showcase" element={<MentorShowcase />} />
          <Route path="/demo-mentor" element={<MentorShowcase />} />
          <Route path="/early-access" element={<EarlyAccess />} />
          <Route path="/mentor-package" element={<MentorPackage />} />
          <Route path="/mentor-application" element={<MentorApplication />} />
          <Route path="/mentor-application-status" element={
            <ProtectedRoute>
              <MentorApplicationStatus />
            </ProtectedRoute>
          } />
          <Route path="/circles" element={<Navigate to="/directory/circles" replace />} />
          <Route path="/my-circles" element={
            <ProtectedRoute>
              <MyCircles />
            </ProtectedRoute>
          } />
          <Route path="/mentor-events" element={
            <ProtectedRoute>
              <MentorEvents />
            </ProtectedRoute>
          } />
          <Route path="/circles/:id" element={<CircleDetail />} />
          <Route path="/circles/join/:inviteCode" element={<JoinCircleByCode />} />
          <Route path="/circles/:id/payment" element={<CirclePayment />} />
          <Route path="/create-circle" element={
            <ProtectedRoute>
              <RouteErrorBoundary title="Create Circle crashed">
                <CreateCircle />
              </RouteErrorBoundary>
            </ProtectedRoute>
          } />
          <Route path="/circles/:id/manage" element={
            <ProtectedRoute>
              <CircleSettings />
            </ProtectedRoute>
          } />
          <Route path="/circle-management" element={<CircleManagement />} />
          <Route path="/request-circle" element={
            <ProtectedRoute>
              <RequestCircle />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/finder" element={
            <ProtectedRoute>
              <FinderDashboard />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/mentor" element={
            <ProtectedRoute>
              <MentorDashboard />
            </ProtectedRoute>
          } />
          <Route path="/messages" element={
            <ProtectedRoute>
              <MessagesPage />
            </ProtectedRoute>
          } />
          <Route path="/bookings" element={
            <ProtectedRoute>
              <BookingsPage />
            </ProtectedRoute>
          } />
          <Route path="/finder/:finderId" element={
            <ProtectedRoute>
              <FinderProfile />
            </ProtectedRoute>
          } />
        <Route path="/directory/:tab?" element={<Campus />} />
        <Route path="/discover/:tab?" element={<Navigate to="/directory" replace />} />
        <Route path="/discover" element={<Navigate to="/directory" replace />} />
        <Route path="/campus" element={<Navigate to="/directory" replace />} />
        <Route path="/browse" element={<Navigate to="/directory" replace />} />
        <Route path="/browse-old" element={<Browse />} />
        <Route path="/academy" element={
          <ProtectedRoute>
            <PersonalAcademy />
          </ProtectedRoute>
        } />
        <Route path="/personal-academy" element={
          <ProtectedRoute>
            <PersonalAcademy />
          </ProtectedRoute>
        } />
        <Route path="/mentor-academy" element={
          <ProtectedRoute>
            <MentorAcademy />
          </ProtectedRoute>
        } />
        <Route path="/founder-signup" element={<FounderSignup />} />
        <Route path="/alpha-launch" element={<AlphaLaunch />} />
        <Route path="/founding-member-benefits" element={<FoundingMemberBenefits />} />
        <Route path="/presignup-success" element={<PreSignupSuccess />} />
        <Route path="/impact-map" element={<ImpactMapPage />} />
        <Route path="/test-founder" element={<TestFounderPage />} />
        <Route path="/test-mentors" element={<TestMentorProfiles />} />
        <Route path="/founding-members" element={<FoundingMembers />} />
        <Route path="/co-founders" element={<CoFounders />} />
        <Route path="/founding-member-flow" element={<FoundingMemberFlow />} />
        <Route path="/profile-setup" element={<ProfileSetup />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/panel" element={
          <AdminProtectedRoute>
            <EnhancedAdminPanel />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/reports" element={
          <AdminProtectedRoute>
            <AdminReports />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/user-actions" element={
          <AdminProtectedRoute>
            <AdminUserActions />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/payouts" element={
          <AdminProtectedRoute>
            <PayoutManagement />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/cockpit" element={
          <AdminProtectedRoute>
            <FYMCockpit />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/software-budget" element={
          <AdminProtectedRoute>
            <SoftwareBudget />
          </AdminProtectedRoute>
        } />
        <Route path="/mentor-welcome" element={
          <ProtectedRoute>
            <MentorWelcome />
          </ProtectedRoute>
        } />
        <Route path="/mentor-profile" element={
          <ProtectedRoute>
            <MentorProfileEdit />
          </ProtectedRoute>
        } />
        <Route path="/mentor-verification" element={
          <ProtectedRoute>
            <MentorVerification />
          </ProtectedRoute>
        } />
        <Route path="/sessions" element={
          <ProtectedRoute>
            <Sessions />
          </ProtectedRoute>
        } />
        <Route path="/ai-matching" element={
          <ProtectedRoute>
            <AIMatching />
          </ProtectedRoute>
        } />
        <Route path="/community" element={
          <ProtectedRoute>
            <Community />
          </ProtectedRoute>
        } />
        <Route path="/help" element={
          <ProtectedRoute>
            <HelpFeedback />
          </ProtectedRoute>
        } />
        <Route path="/notifications" element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        } />
        <Route path="/progress-tracking" element={
          <ProtectedRoute>
            <ProgressTracking />
          </ProtectedRoute>
        } />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/subscription-success" element={
          <ProtectedRoute>
            <SubscriptionSuccess />
          </ProtectedRoute>
        } />
        <Route path="/benefits" element={<Benefits />} />
        <Route path="/success-stories" element={<SuccessStories />} />
        <Route path="/business-tools" element={<BusinessTools />} />
        <Route path="/fym-pro" element={<FYMPro />} />
        <Route path="/team" element={<Team />} />
        <Route path="/mission" element={<Mission />} />
        <Route path="/why-fym" element={<WhyFym />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:eventId" element={<EventDetailPage />} />
        <Route path="/events-rsvp/:eventId" element={<EventRSVP />} />
        <Route path="/events/alpha-launch" element={<Sept16RSVP />} />
        <Route path="/events/sept16-rsvp" element={<Navigate to="/events/alpha-launch" replace />} />
        <Route path="/Sept16RSVP" element={<Navigate to="/events/alpha-launch" replace />} />
          <Route path="/fym-access-rsvp" element={<FYMAccessRSVP />} />
        <Route path="/about" element={<About />} />
        <Route path="/who-is-find-your-mentor" element={<WhoIsGetMyselfHelp />} />
        <Route path="/golden-circle" element={<GoldenCircle />} />
        <Route path="/become-mentor" element={<BecomeMentor />} />
        <Route path="/get-started" element={<OnboardingExplainer />} />
        <Route path="/for-finders" element={<ForFinders />} />
        <Route path="/for-mentors" element={<ForMentors />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/demo" element={<Demo />} />
        <Route path="/achievements" element={
          <ProtectedRoute>
            <Achievements />
          </ProtectedRoute>
        } />
        <Route path="/membership" element={<Membership />} />
        <Route path="/news" element={<News />} />
        <Route path="/news/:slug" element={<NewsPost />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/terms-of-service" element={<TermsOfService />} />
        <Route path="/community-guidelines" element={<CommunityGuidelines />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/privacy-policy" element={<Privacy />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="/test-lisa-setup" element={<TestLisaSetup />} />
        <Route path="/mentor-toolbox-v1" element={<Toolbox />} />
        <Route path="/settings" element={
          <ProtectedRoute>
            <AccountSettings />
          </ProtectedRoute>
        } />
        <Route path="/account-settings" element={<Navigate to="/settings" replace />} />
        <Route path="/subscription-management" element={
          <ProtectedRoute>
            <SubscriptionManagement />
          </ProtectedRoute>
        } />
        <Route path="/billing-history" element={
          <ProtectedRoute>
            <BillingHistory />
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/404" />} />
      </Routes>
      
      <GlobalScoutChat />
      <AccountPickerPopup />
    </Router>
  );
};

export default App;