package com.feedback.feedbackplatform.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.feedback.feedbackplatform.dto.CheckoutResponse;
import com.feedback.feedbackplatform.dto.VerifyPaymentRequest;
import com.feedback.feedbackplatform.exception.ApiException;
import com.feedback.feedbackplatform.service.CheckoutService;
import com.feedback.feedbackplatform.service.RazorpayService;
import org.springframework.beans.factory.annotation.Value;
import java.util.Map;
import com.feedback.feedbackplatform.dto.ProjectDto;
import com.feedback.feedbackplatform.service.ProjectQueryService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import com.feedback.feedbackplatform.model.User;
import com.feedback.feedbackplatform.service.PaymentService;
import com.feedback.feedbackplatform.service.UserService;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/payments")
public class PaymentController {

    private final PaymentService paymentService;
    private final UserService userService;
    private final ProjectQueryService projectQueryService;

    private final CheckoutService checkout;
    private final RazorpayService razorpay;
    private final ObjectMapper json;
    private final boolean simulate;

    public PaymentController(
            CheckoutService checkout,
            RazorpayService razorpay,
            ObjectMapper json,
            @Value("${app.payments.simulate:false}") boolean simulate,
            PaymentService paymentService,
            UserService userService,
            ProjectQueryService projectQueryService
    ) {
        this.checkout = checkout;
        this.razorpay = razorpay;
        this.json = json;
        this.simulate = simulate;
        this.paymentService = paymentService;
        this.userService = userService;
        this.projectQueryService = projectQueryService;
    }

    // 🔐 DEVELOPER: deposit escrow for a project
    @PreAuthorize("hasRole('DEVELOPER')")
    @PostMapping("/deposit/{projectId}")
    public ResponseEntity<ProjectDto> deposit(
            @PathVariable Long projectId,
            Authentication authentication
    ) {
        User developer =
                userService.getByEmail(authentication.getName());

        if (!simulate) {
            throw ApiException.forbidden("Pay with Razorpay to fund this project");
        }
        paymentService.depositToEscrow(projectId, developer);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(projectQueryService.get(projectId, developer));
    }

    /** "razorpay", "test" (no money moves) or "off". */
    @GetMapping("/mode")
    public Map<String, String> mode() {
        return Map.of("mode", razorpay.isConfigured() ? "razorpay" : simulate ? "test" : "off");
    }

    @PreAuthorize("hasRole('DEVELOPER')")
    @PostMapping("/order/{projectId}")
    public CheckoutResponse order(@PathVariable Long projectId, Authentication authentication) {
        return checkout.createOrder(projectId, userService.getByEmail(authentication.getName()));
    }

    @PreAuthorize("hasRole('DEVELOPER')")
    @PostMapping("/verify")
    public ProjectDto verify(@RequestBody VerifyPaymentRequest request, Authentication authentication) {
        User developer = userService.getByEmail(authentication.getName());
        Long projectId = checkout.confirm(
                request.orderId(), request.paymentId(), request.signature(), developer);
        return projectQueryService.get(projectId, developer);
    }

    /** Called by Razorpay (no login); covers a browser closed right after paying. */
    @PostMapping("/webhook")
    public ResponseEntity<Void> webhook(
            @RequestBody String body,
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature
    ) throws JsonProcessingException {
        if (!razorpay.isWebhookSignatureValid(body, signature)) {
            throw ApiException.badRequest("Bad signature");
        }
        JsonNode event = json.readTree(body);
        if ("order.paid".equals(event.path("event").asText())) {
            JsonNode payment = event.path("payload").path("payment").path("entity");
            checkout.confirmFromWebhook(
                    payment.path("order_id").asText(), payment.path("id").asText());
        }
        return ResponseEntity.ok().build();
    }

    // ⚙️ SYSTEM/ADMIN: release payment to reviewer wallet
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/release/{projectId}")
    public String releasePayment(
            @PathVariable Long projectId,
            @RequestParam int amount,
            @RequestParam String reviewerEmail
    ) {
        User reviewer = userService.getByEmail(reviewerEmail);

        paymentService.releasePayment(projectId, amount, reviewer);
        return "Payment released & wallet credited";
    }
}
