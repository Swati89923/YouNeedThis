package com.feedback.feedbackplatform.controller;

import com.feedback.feedbackplatform.dto.SupabaseLoginRequest;
import com.feedback.feedbackplatform.service.SupabaseAuthService;
import com.feedback.feedbackplatform.dto.RegisterRequest;
import com.feedback.feedbackplatform.dto.LoginRequest;
import com.feedback.feedbackplatform.dto.LoginResponse;
import com.feedback.feedbackplatform.model.User;
import com.feedback.feedbackplatform.service.UserService;
import com.feedback.feedbackplatform.security.JwtUtil;
import com.feedback.feedbackplatform.dto.UserProfileResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserService userService;
    private final JwtUtil jwtUtil;

    private final SupabaseAuthService supabaseAuth;

    public AuthController(UserService userService, JwtUtil jwtUtil, SupabaseAuthService supabaseAuth) {
        this.supabaseAuth = supabaseAuth;
        this.userService = userService;
        this.jwtUtil = jwtUtil;
    }

    // 🔓 REGISTER (PUBLIC)
    @PostMapping("/register")
    public ResponseEntity<UserProfileResponse> register(
            @RequestBody RegisterRequest request
    ) {
        User user = userService.registerUser(
                request.getName(),
                request.getEmail(),
                request.getPassword(),
                request.getRole()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(
                new UserProfileResponse(
                        user.getId(), user.getName(), user.getEmail(),
                        user.getRole(), null, user.getAvatarUrl()));
    }

    /** Exchange a Supabase access token (Google or email sign-in) for our token. */
    @PostMapping("/supabase")
    public LoginResponse supabase(@RequestBody SupabaseLoginRequest request) {
        User user = supabaseAuth.signIn(request.accessToken(), request.role());
        return new LoginResponse(
                jwtUtil.generateToken(user.getEmail(), user.getRole().name()),
                user.getEmail(), user.getName(), user.getRole().name());
    }

    // 🔓 LOGIN (PUBLIC)
    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {

        User user = userService.login(
                request.getEmail(),
                request.getPassword()
        );

        String token = jwtUtil.generateToken(
                user.getEmail(),
                user.getRole().name()
        );

        return new LoginResponse(
                token,
                user.getEmail(),
                user.getName(),
                user.getRole().name()
        );
    }
}
