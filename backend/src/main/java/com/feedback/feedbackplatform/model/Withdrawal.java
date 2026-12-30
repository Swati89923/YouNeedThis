package com.feedback.feedbackplatform.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

/** A reviewer's payout request; the super admin pays it and marks it. */
@Entity
public class Withdrawal {

    public enum Status { REQUESTED, PAID, REJECTED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private User user;

    private int amount;

    private String upiId;

    @Enumerated(EnumType.STRING)
    private Status status = Status.REQUESTED;

    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public int getAmount() { return amount; }
    public void setAmount(int amount) { this.amount = amount; }
    public String getUpiId() { return upiId; }
    public void setUpiId(String upiId) { this.upiId = upiId; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
