package com.feedback.feedbackplatform.dto;

public record CheckoutResponse(String keyId, String orderId, long amountPaise, String projectName) {
}
