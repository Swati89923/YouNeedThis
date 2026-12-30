package com.feedback.feedbackplatform.dto;

import java.time.LocalDateTime;

/** Rows of the super admin screens. */
public final class AdminViews {

    private AdminViews() {
    }

    public record Stats(long owners, long reviewers, long products, long pendingReviews,
                        long fundedAmount, long paidToReviewers, long heldInEscrow, long withdrawalsWaiting) {
    }

    public record UserRow(Long id, String name, String email, String role, boolean blocked, int score) {
    }

    public record ProductRow(Long id, String name, String owner, int payPerReview, int slotsLeft,
                             boolean funded, boolean hidden) {
    }

    public record PaymentRow(Long id, String product, String owner, int amount, String status,
                             String orderId, String paymentId, LocalDateTime createdAt) {
    }
}
