package com.feedback.feedbackplatform.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.feedback.feedbackplatform.exception.ApiException;
import com.feedback.feedbackplatform.model.Role;
import com.feedback.feedbackplatform.model.User;
import com.feedback.feedbackplatform.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.UUID;

/**
 * Sign in with Supabase Auth (Google or email + password). The browser signs in with
 * Supabase; we ask Supabase who the access token belongs to and then issue our own JWT.
 */
@Service
public class SupabaseAuthService {

    /** What Supabase says about a token's owner. */
    public record Identity(String email, String name, boolean emailVerified) {
    }

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper json;
    private final String url;
    private final String anonKey;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    public SupabaseAuthService(
            UserRepository users,
            PasswordEncoder passwordEncoder,
            ObjectMapper json,
            @Value("${app.supabase.url:}") String url,
            @Value("${app.supabase.anon-key:}") String anonKey
    ) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.json = json;
        this.url = url.replaceAll("/+$", "");
        this.anonKey = anonKey;
    }

    public User signIn(String accessToken, Role role) {
        Identity identity = identify(accessToken);
        // accounts are matched by email, so an unverified address must never get in
        if (!identity.emailVerified()) {
            throw ApiException.forbidden("Confirm your email address first");
        }
        String email = identity.email().trim().toLowerCase();

        User user = users.findByEmail(email).orElse(null);
        if (user == null) {
            if (role != Role.DEVELOPER && role != Role.REVIEWER) {
                throw ApiException.conflict("ROLE_REQUIRED");
            }
            user = new User();
            user.setEmail(email);
            user.setName(identity.name() == null || identity.name().isBlank()
                    ? email.substring(0, email.indexOf('@')) : identity.name());
            user.setRole(role);
            user.setPassword(randomPassword());
            return users.save(user);
        }
        if (user.isBlocked()) {
            throw ApiException.forbidden("This account is blocked. Contact support.");
        }
        // Supabase now owns this account's password. The admin keeps the one from the environment.
        if (user.getRole() != Role.ADMIN) {
            user.setPassword(randomPassword());
            users.save(user);
        }
        return user;
    }

    private String randomPassword() {
        return passwordEncoder.encode(UUID.randomUUID().toString());
    }

    Identity identify(String accessToken) {
        if (url.isBlank() || anonKey.isBlank()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Supabase sign-in is not set up");
        }
        if (accessToken == null || accessToken.isBlank()) {
            throw ApiException.badRequest("Missing access token");
        }
        try {
            HttpRequest request = HttpRequest.newBuilder(URI.create(url + "/auth/v1/user"))
                    .timeout(Duration.ofSeconds(15))
                    .header("apikey", anonKey)
                    .header("Authorization", "Bearer " + accessToken)
                    .build();
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Sign-in expired. Please try again.");
            }
            JsonNode body = json.readTree(response.body());
            String email = body.path("email").asText("");
            if (email.isBlank()) {
                throw ApiException.badRequest("Your sign-in has no email address");
            }
            JsonNode meta = body.path("user_metadata");
            String name = meta.path("full_name").asText(meta.path("name").asText(""));
            boolean verified = !body.path("email_confirmed_at").asText("").isBlank();
            return new Identity(email, name, verified);
        } catch (java.io.IOException e) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Could not reach the sign-in service");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Could not reach the sign-in service");
        }
    }
}
