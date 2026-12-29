package com.feedback.feedbackplatform.dto;

public record VerifyPaymentRequest(String orderId, String paymentId, String signature) {
}
