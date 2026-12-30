export type Role = "DEVELOPER" | "REVIEWER" | "ADMIN";
export type FeedbackStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Session {
  token: string;
  email: string;
  name: string;
  role: Role;
}

export interface Project {
  id: number;
  projectName: string;
  description: string;
  projectLink: string | null;
  reviewersNeeded: number;
  payPerReview: number;
  createdAt: string | null;
  developerId: number;
  developerName: string;
  funded: boolean;
  escrowTotal: number;
  escrowRemaining: number;
  assignedToMe: boolean;
  feedbackSubmittedByMe: boolean;
  feedbackCount: number;
  pendingFeedbackCount: number;
  category: string | null;
  imageData: string | null;
  hidden: boolean;
}

export interface Feedback {
  id: number;
  rating: number;
  comment: string;
  status: FeedbackStatus;
  projectId: number;
  projectName: string;
  reviewerId: number;
  reviewerName: string;
  payPerReview: number;
  createdAt: string | null;
}

export interface FeedbackComment {
  id: number;
  message: string;
  authorId: number;
  authorName: string;
  authorRole: Role;
  createdAt: string | null;
}

export interface AppNotification {
  id: number;
  message: string;
  seen: boolean;
  createdAt: string | null;
}

export interface DeveloperStats {
  totalProjects: number;
  totalFeedbacks: number;
  pendingReview: number;
  totalSpent: number;
  escrowRemaining: number;
  avgRating: number;
}

export interface ReviewerStats {
  totalFeedbacks: number;
  approvedFeedbacks: number;
  pendingFeedbacks: number;
  activeProjects: number;
  reviewerScore: number;
  totalEarnings: number;
  walletBalance: number;
}

export interface PublicProduct {
  id: number;
  name: string;
  description: string;
  category: string | null;
  imageData: string | null;
  payPerReview: number;
  slotsLeft: number;
}

export interface Checkout {
  keyId: string;
  orderId: string;
  amountPaise: number;
  projectName: string;
}

export interface Withdrawal {
  id: number;
  userName: string;
  userEmail: string;
  amount: number;
  upiId: string | null;
  status: "REQUESTED" | "PAID" | "REJECTED";
  createdAt: string | null;
}

export interface AdminStats {
  owners: number;
  reviewers: number;
  products: number;
  pendingReviews: number;
  fundedAmount: number;
  paidToReviewers: number;
  heldInEscrow: number;
  withdrawalsWaiting: number;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  blocked: boolean;
  score: number;
}

export interface AdminProduct {
  id: number;
  name: string;
  owner: string;
  payPerReview: number;
  slotsLeft: number;
  funded: boolean;
  hidden: boolean;
}

export interface AdminPayment {
  id: number;
  product: string;
  owner: string;
  amount: number;
  status: "CREATED" | "PAID" | "REFUND_DUE";
  orderId: string;
  paymentId: string | null;
  createdAt: string | null;
}

export interface NewProject {
  category?: string;
  imageData?: string;
  projectName: string;
  description: string;
  projectLink: string;
  reviewersNeeded: number;
  payPerReview: number;
}
