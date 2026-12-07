import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import ProtectedRoute from "./components/common/admin/ProtectedRoute.jsx";
import Loading from "./components/common/Loading.jsx";
import HomePage from "./pages/public/HomePage.jsx";
import AboutPage from "./pages/public/AboutPage.jsx";
import ServicesPage from "./pages/public/ServicesPage.jsx";
import TechStackPage from "./pages/public/TechStackPage.jsx";
import ProjectsPage from "./pages/public/ProjectsPage.jsx";
import ProjectDetailPage from "./pages/public/ProjectDetailPage.jsx";
import ContactPage from "./pages/public/ContactPage.jsx";
import RequirementFormPage from "./pages/client/RequirementFormPage.jsx";
import PaymentPage from "./pages/client/PaymentPage.jsx";
import TestimonialFormPage from "./pages/client/TestimonialFormPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

const AdminLoginPage = lazy(() => import("./pages/admin/AdminLoginPage.jsx"));
const DashboardPage = lazy(() => import("./pages/admin/DashboardPage.jsx"));
const ClientsPage = lazy(() => import("./pages/admin/ClientsPage.jsx"));
const ClientDetailPage = lazy(() => import("./pages/admin/ClientDetailPage.jsx"));
const PaymentsPage = lazy(() => import("./pages/admin/PaymentsPage.jsx"));
const AdminProjectsPage = lazy(() => import("./pages/admin/ProjectsPage.jsx"));
const AdminServicesPage = lazy(() => import("./pages/admin/ServicesPage.jsx"));
const SkillsPage = lazy(() => import("./pages/admin/SkillsPage.jsx"));
const TestimonialsPage = lazy(() => import("./pages/admin/TestimonialsPage.jsx"));
const SettingsPage = lazy(() => import("./pages/admin/SettingsPage.jsx"));
const ContactsPage = lazy(() => import("./pages/admin/ContactsPage.jsx"));
const LeadsPage = lazy(() => import("./pages/admin/LeadsPage.jsx"));
const LeadDetailPage = lazy(() => import("./pages/admin/LeadDetailPage.jsx"));
const ConversationPage = lazy(() => import("./pages/client/ConversationPage.jsx"));

export default function App() {
  return <Suspense fallback={<Loading />}>
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/tech-stack" element={<TechStackPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>
      <Route path="/client/requirements/:token" element={<RequirementFormPage />} />
      <Route path="/client/conversation/:token" element={<ConversationPage />} />
      <Route path="/client/payment/:token" element={<PaymentPage />} />
      <Route path="/client/testimonial/:token" element={<TestimonialFormPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="contacts" element={<ContactsPage />} />
        <Route path="leads" element={<LeadsPage />} />
        <Route path="leads/:id" element={<LeadDetailPage />} />
        <Route path="clients/:id" element={<ClientDetailPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="projects" element={<AdminProjectsPage />} />
        <Route path="services" element={<AdminServicesPage />} />
        <Route path="tech-stack" element={<SkillsPage />} />
        <Route path="testimonials" element={<TestimonialsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </Suspense>;
}
