package com.feedback.feedbackplatform.dto;

import com.feedback.feedbackplatform.model.Withdrawal;

import java.time.LocalDateTime;

public record WithdrawalDto(Long id, String userName, String userEmail, int amount, String upiId,
                            String status, LocalDateTime createdAt) {

    public static WithdrawalDto of(Withdrawal w) {
        return new WithdrawalDto(w.getId(), w.getUser().getName(), w.getUser().getEmail(), w.getAmount(),
                w.getUpiId(), w.getStatus().name(), w.getCreatedAt());
    }
}
