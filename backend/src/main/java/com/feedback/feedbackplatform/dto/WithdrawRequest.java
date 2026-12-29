package com.feedback.feedbackplatform.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;

public record WithdrawRequest(
        @Min(value = 1, message = "Amount must be at least 1")
        int amount,
        @Pattern(regexp = "[\\w.\\-]{2,}@[A-Za-z][\\w]{1,}", message = "Enter a valid UPI ID, like name@bank")
        String upiId
) {
}
