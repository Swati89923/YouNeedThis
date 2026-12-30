package com.feedback.feedbackplatform.dto;

public record PublicProduct(Long id, String name, String description, String category, String imageData,
                            int payPerReview, int slotsLeft) {
}
