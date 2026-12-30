import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import type { Role } from "./api/types";
import Layout from "./components/Layout";
import {
  AdminPayments,
  AdminProducts,
  AdminReviews,
  AdminUsers,
  AdminWithdrawals,
} from "./pages/admin/AdminPages";
import AuthCallbackPage from "./pages/AuthCallbackPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import HomePage from "./pages/HomePage";
import LegalPage from "./pages/LegalPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import BrowsePage from "./pages/BrowsePage";
import DashboardPage from "./pages/DashboardPage";
import InboxPage from "./pages/InboxPage";
import LoginPage from "./pages/LoginPage";
import MyFeedbackPage from "./pages/MyFeedbackPage";
import MyProjectsPage from "./pages/MyProjectsPage";
import NewProjectPage from "./pages/NewProjectPage";
import NotFoundPage from "./pages/NotFoundPage";
import NotificationsPage from "./pages/NotificationsPage";
import ProjectDetailPage from "./pages/ProjectDetailPage";
import WalletPage from "./pages/WalletPage";
import WorkPage from "./pages/WorkPage";

/** Sends signed-out visitors to the login page and remembers where they wanted to go. */
function RequireAuth() {
  const { session } = useAuth();
  const location = useLocation();
  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Layout />;
}

/** Only lets the given role through. Everyone else sees the dashboard. */
function RequireRole({ role }: { role: Role }) {
  const { session } = useAuth();
  if (session?.role !== role) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <Routes>
      <Route index element={<HomePage />} />
      <Route path="/login" element={<LoginPage key="login" />} />
      <Route path="/signup" element={<LoginPage key="signup" mode="signup" />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
      <Route path="/legal/:page" element={<LegalPage />} />

      <Route element={<RequireAuth />}>
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="projects/:id" element={<ProjectDetailPage />} />
        <Route path="notifications" element={<NotificationsPage />} />

        <Route element={<RequireRole role="DEVELOPER" />}>
          <Route path="projects" element={<MyProjectsPage />} />
          <Route path="projects/new" element={<NewProjectPage />} />
          <Route path="inbox" element={<InboxPage />} />
        </Route>

        <Route element={<RequireRole role="REVIEWER" />}>
          <Route path="browse" element={<BrowsePage />} />
          <Route path="work" element={<WorkPage />} />
          <Route path="my-feedback" element={<MyFeedbackPage />} />
          <Route path="wallet" element={<WalletPage />} />
        </Route>

        <Route element={<RequireRole role="ADMIN" />}>
          <Route path="admin/users" element={<AdminUsers />} />
          <Route path="admin/products" element={<AdminProducts />} />
          <Route path="admin/reviews" element={<AdminReviews />} />
          <Route path="admin/payments" element={<AdminPayments />} />
          <Route path="admin/withdrawals" element={<AdminWithdrawals />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
