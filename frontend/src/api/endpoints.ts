import { request } from "./client";
import type {
  AppNotification,
  DeveloperStats,
  Feedback,
  FeedbackComment,
  NewProject,
  Project,
  ReviewerStats,
  Role,
  Session,
  PublicProduct,
  Checkout,
  Withdrawal,
  AdminStats,
  AdminUser,
  AdminProduct,
  AdminPayment,
} from "./types";

export const api = {
  // ----- auth -----
  login: (email: string, password: string) =>
    request<Session & { token: string }>("/api/v1/auth/login", {
      method: "POST",
      body: { email, password },
      anonymous: true,
    }),
  register: (name: string, email: string, password: string, role: Role) =>
    request<{ id: number }>("/api/v1/auth/register", {
      method: "POST",
      body: { name, email, password, role },
      anonymous: true,
    }),

  supabaseLogin: (accessToken: string, role?: Role) =>
    request<Session>("/api/v1/auth/supabase", {
      method: "POST",
      body: { accessToken, role },
      anonymous: true,
    }),

  // ----- public home page -----
  publicProducts: () =>
    request<PublicProduct[]>("/api/v1/public/products", { anonymous: true }),
  publicStats: () =>
    request<{ members: number; products: number; reviews: number }>("/api/v1/public/stats", {
      anonymous: true,
    }),

  // ----- payments -----
  paymentMode: () => request<{ mode: "razorpay" | "test" | "off" }>("/payments/mode"),
  createOrder: (id: number) => request<Checkout>(`/payments/order/${id}`, { method: "POST" }),
  verifyPayment: (orderId: string, paymentId: string, signature: string) =>
    request<Project>("/payments/verify", {
      method: "POST",
      body: { orderId, paymentId, signature },
    }),

  // ----- super admin -----
  adminStats: () => request<AdminStats>("/admin/stats"),
  adminUsers: () => request<AdminUser[]>("/admin/users"),
  blockUser: (id: number, value: boolean) =>
    request<AdminUser>(`/admin/users/${id}/blocked?value=${value}`, { method: "POST" }),
  adminProducts: () => request<AdminProduct[]>("/admin/products"),
  hideProduct: (id: number, value: boolean) =>
    request<AdminProduct>(`/admin/products/${id}/hidden?value=${value}`, { method: "POST" }),
  adminPendingReviews: () => request<Feedback[]>("/admin/feedbacks/pending"),
  adminDecideReview: (id: number, decision: "approve" | "reject") =>
    request<string>(`/admin/feedbacks/${id}/${decision}`, { method: "POST" }),
  adminPayments: () => request<AdminPayment[]>("/admin/payments"),
  adminWithdrawals: () => request<Withdrawal[]>("/admin/withdrawals"),
  resolveWithdrawal: (id: number, action: "paid" | "reject") =>
    request<Withdrawal>(`/admin/withdrawals/${id}/${action}`, { method: "POST" }),
  myWithdrawals: () => request<Withdrawal[]>("/wallet/withdrawals"),

  // ----- projects -----
  availableProjects: () => request<Project[]>("/projects"),
  myProjects: () => request<Project[]>("/projects/mine"),
  assignedProjects: () => request<Project[]>("/projects/assigned"),
  project: (id: number) => request<Project>(`/projects/${id}`),
  createProject: (project: NewProject) =>
    request<Project>("/projects", { method: "POST", body: project }),
  fundProject: (id: number) =>
    request<Project>(`/payments/deposit/${id}`, { method: "POST" }),
  takeProject: (id: number) =>
    request<Project>(`/projects/${id}/assign`, { method: "POST" }),

  // ----- feedback -----
  submitFeedback: (projectId: number, rating: number, comment: string) =>
    request<Feedback>(`/api/v1/feedback/project/${projectId}`, {
      method: "POST",
      body: { rating, comment },
    }),
  myFeedback: () => request<Feedback[]>("/api/v1/feedback/mine"),
  receivedFeedback: () => request<Feedback[]>("/api/v1/feedback/received"),
  projectFeedback: (projectId: number) =>
    request<Feedback[]>(`/api/v1/feedback/project/${projectId}`),
  approveFeedback: (id: number) =>
    request<Feedback>(`/api/v1/feedback/${id}/approve`, { method: "POST" }),
  rejectFeedback: (id: number) =>
    request<Feedback>(`/api/v1/feedback/${id}/reject`, { method: "POST" }),

  // ----- comments -----
  comments: (feedbackId: number) =>
    request<FeedbackComment[]>(`/feedback-comments/${feedbackId}`),
  addComment: (feedbackId: number, message: string) =>
    request<FeedbackComment>(`/feedback-comments/${feedbackId}`, {
      method: "POST",
      body: { message },
    }),

  // ----- money, stats, notifications -----
  wallet: () => request<{ balance: number }>("/wallet"),
  withdraw: (amount: number, upiId: string) =>
    request<{ balance: number }>("/wallet/withdraw", {
      method: "POST",
      body: { amount, upiId },
    }),
  developerStats: () => request<DeveloperStats>("/api/v1/dashboard/developer"),
  reviewerStats: () => request<ReviewerStats>("/api/v1/dashboard/reviewer"),
  notifications: () => request<AppNotification[]>("/notifications"),
  markAllNotificationsRead: () =>
    request<void>("/notifications/read-all", { method: "POST" }),
};
