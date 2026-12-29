package com.feedback.feedbackplatform.controller;

import com.feedback.feedbackplatform.dto.AdminViews.PaymentRow;
import com.feedback.feedbackplatform.dto.AdminViews.ProductRow;
import com.feedback.feedbackplatform.dto.AdminViews.Stats;
import com.feedback.feedbackplatform.dto.AdminViews.UserRow;
import com.feedback.feedbackplatform.dto.WithdrawalDto;
import com.feedback.feedbackplatform.model.User;
import com.feedback.feedbackplatform.service.AdminService;
import com.feedback.feedbackplatform.service.UserService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Super admin only. */
@RestController
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService admin;
    private final UserService users;

    public AdminController(AdminService admin, UserService users) {
        this.admin = admin;
        this.users = users;
    }

    private User caller(Authentication authentication) {
        return users.getByEmail(authentication.getName());
    }

    @GetMapping("/stats")
    public Stats stats() {
        return admin.stats();
    }

    @GetMapping("/users")
    public List<UserRow> users() {
        return admin.users();
    }

    @PostMapping("/users/{id}/blocked")
    public UserRow block(@PathVariable Long id, @RequestParam boolean value, Authentication a) {
        return admin.setBlocked(id, value, caller(a));
    }

    @GetMapping("/products")
    public List<ProductRow> products() {
        return admin.products();
    }

    @PostMapping("/products/{id}/hidden")
    public ProductRow hide(@PathVariable Long id, @RequestParam boolean value, Authentication a) {
        return admin.setHidden(id, value, caller(a));
    }

    @GetMapping("/payments")
    public List<PaymentRow> payments() {
        return admin.payments();
    }

    @GetMapping("/withdrawals")
    public List<WithdrawalDto> withdrawals() {
        return admin.withdrawals();
    }

    @PostMapping("/withdrawals/{id}/paid")
    public WithdrawalDto paid(@PathVariable Long id, Authentication a) {
        return admin.resolve(id, true, caller(a));
    }

    @PostMapping("/withdrawals/{id}/reject")
    public WithdrawalDto reject(@PathVariable Long id, Authentication a) {
        return admin.resolve(id, false, caller(a));
    }
}
