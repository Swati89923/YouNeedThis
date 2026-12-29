package com.feedback.feedbackplatform.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

/** One Razorpay order for funding a project's escrow. */
@Entity
public class PaymentOrder {

    public enum Status {
        CREATED, PAID,
        /** Money was captured but the project was already funded: refund it in Razorpay. */
        REFUND_DUE
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String orderId;

    private String paymentId;

    private int amount;

    @Enumerated(EnumType.STRING)
    private Status status = Status.CREATED;

    @ManyToOne
    private FeedbackProject project;

    @ManyToOne
    private User developer;

    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public String getOrderId() { return orderId; }
    public void setOrderId(String orderId) { this.orderId = orderId; }
    public String getPaymentId() { return paymentId; }
    public void setPaymentId(String paymentId) { this.paymentId = paymentId; }
    public int getAmount() { return amount; }
    public void setAmount(int amount) { this.amount = amount; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public FeedbackProject getProject() { return project; }
    public void setProject(FeedbackProject project) { this.project = project; }
    public User getDeveloper() { return developer; }
    public void setDeveloper(User developer) { this.developer = developer; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
