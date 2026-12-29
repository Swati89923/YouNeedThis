package com.feedback.feedbackplatform.dto;

import com.feedback.feedbackplatform.model.Role;

public record SupabaseLoginRequest(String accessToken, Role role) {
}
