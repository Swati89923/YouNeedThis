package com.feedback.feedbackplatform.service;

import com.feedback.feedbackplatform.dto.CheckoutResponse;
import com.feedback.feedbackplatform.exception.ApiException;
import com.feedback.feedbackplatform.model.FeedbackProject;
import com.feedback.feedbackplatform.model.PaymentOrder;
import com.feedback.feedbackplatform.model.User;
import com.feedback.feedbackplatform.repository.EscrowTransactionRepository;
import com.feedback.feedbackplatform.repository.FeedbackProjectRepository;
import com.feedback.feedbackplatform.repository.PaymentOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Funds a project's escrow through Razorpay Checkout. */
@Service
public class CheckoutService {

    private final RazorpayService razorpay;
    private final PaymentService payments;
    private final PaymentOrderRepository orders;
    private final FeedbackProjectRepository projects;
    private final EscrowTransactionRepository escrows;

    public CheckoutService(RazorpayService razorpay, PaymentService payments, PaymentOrderRepository orders,
                           FeedbackProjectRepository projects, EscrowTransactionRepository escrows) {
        this.razorpay = razorpay;
        this.payments = payments;
        this.orders = orders;
        this.projects = projects;
        this.escrows = escrows;
    }

    @Transactional
    public CheckoutResponse createOrder(Long projectId, User developer) {
        if (!razorpay.isConfigured()) {
            throw ApiException.conflict("Online payment is not set up yet");
        }
        FeedbackProject project = projects.findById(projectId)
                .orElseThrow(() -> ApiException.notFound("Project not found"));
        if (!project.getCreatedBy().getId().equals(developer.getId())) {
            throw ApiException.forbidden("This is not your project");
        }
        if (escrows.findByProjectId(projectId).isPresent()) {
            throw ApiException.conflict("This project is already funded");
        }
        int amount;
        try {
            amount = Math.multiplyExact(project.getReviewersNeeded(), project.getPayPerReview());
        } catch (ArithmeticException e) {
            throw ApiException.badRequest("The total amount is too large");
        }

        PaymentOrder order = new PaymentOrder();
        order.setOrderId(razorpay.createOrder(amount, "project-" + projectId));
        order.setAmount(amount);
        order.setProject(project);
        order.setDeveloper(developer);
        orders.save(order);
        return new CheckoutResponse(razorpay.keyId(), order.getOrderId(), amount * 100L,
                project.getProjectName());
    }

    /** The browser's report of a successful checkout; trusted only if the signature is right. */
    @Transactional
    public Long confirm(String orderId, String paymentId, String signature, User developer) {
        if (!razorpay.isPaymentSignatureValid(orderId, paymentId, signature)) {
            throw ApiException.badRequest("Payment could not be verified");
        }
        PaymentOrder order = orders.findByOrderId(orderId)
                .orElseThrow(() -> ApiException.notFound("Order not found"));
        if (!order.getDeveloper().getId().equals(developer.getId())) {
            throw ApiException.forbidden("This is not your order");
        }
        settle(order, paymentId);
        return order.getProject().getId();
    }

    /** Razorpay's own report (webhook, signature already checked). Unknown orders are ignored. */
    @Transactional
    public void confirmFromWebhook(String orderId, String paymentId) {
        orders.findByOrderId(orderId).ifPresent(order -> settle(order, paymentId));
    }

    private void settle(PaymentOrder order, String paymentId) {
        if (order.getStatus() != PaymentOrder.Status.CREATED) {
            return;
        }
        order.setPaymentId(paymentId);
        Long projectId = order.getProject().getId();
        if (escrows.findByProjectId(projectId).isPresent()) {
            order.setStatus(PaymentOrder.Status.REFUND_DUE);
        } else {
            payments.depositToEscrow(projectId, order.getDeveloper());
            order.setStatus(PaymentOrder.Status.PAID);
        }
        orders.save(order);
    }
}
