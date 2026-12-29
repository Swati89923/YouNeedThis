package com.feedback.feedbackplatform.service;

import com.feedback.feedbackplatform.dto.AdminViews.PaymentRow;
import com.feedback.feedbackplatform.dto.AdminViews.ProductRow;
import com.feedback.feedbackplatform.dto.AdminViews.Stats;
import com.feedback.feedbackplatform.dto.AdminViews.UserRow;
import com.feedback.feedbackplatform.dto.WithdrawalDto;
import com.feedback.feedbackplatform.exception.ApiException;
import com.feedback.feedbackplatform.model.*;
import com.feedback.feedbackplatform.repository.*;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class AdminService {

    private final UserRepository users;
    private final FeedbackProjectRepository projects;
    private final FeedbackRepository feedbacks;
    private final EscrowTransactionRepository escrows;
    private final PaymentOrderRepository orders;
    private final WithdrawalRepository withdrawals;
    private final WalletService wallets;
    private final NotificationService notifications;
    private final AuditService audit;

    public AdminService(UserRepository users, FeedbackProjectRepository projects, FeedbackRepository feedbacks,
                        EscrowTransactionRepository escrows, PaymentOrderRepository orders,
                        WithdrawalRepository withdrawals, WalletService wallets,
                        NotificationService notifications, AuditService audit) {
        this.users = users;
        this.projects = projects;
        this.feedbacks = feedbacks;
        this.escrows = escrows;
        this.orders = orders;
        this.withdrawals = withdrawals;
        this.wallets = wallets;
        this.notifications = notifications;
        this.audit = audit;
    }

    public Stats stats() {
        List<User> all = users.findAll();
        List<EscrowTransaction> money = escrows.findAll();
        long funded = money.stream().mapToLong(EscrowTransaction::getTotalAmount).sum();
        long held = money.stream().mapToLong(EscrowTransaction::getRemainingAmount).sum();
        return new Stats(
                all.stream().filter(u -> u.getRole() == Role.DEVELOPER).count(),
                all.stream().filter(u -> u.getRole() == Role.REVIEWER).count(),
                projects.count(),
                feedbacks.countByStatus(FeedbackStatus.PENDING),
                funded,
                funded - held,
                held,
                withdrawals.findAll().stream()
                        .filter(w -> w.getStatus() == Withdrawal.Status.REQUESTED).count());
    }

    public List<UserRow> users() {
        return users.findAll(Sort.by(Sort.Direction.DESC, "id")).stream().map(AdminService::row).toList();
    }

    @Transactional
    public UserRow setBlocked(Long id, boolean blocked, User admin) {
        User user = users.findById(id).orElseThrow(() -> ApiException.notFound("User not found"));
        if (user.getRole() == Role.ADMIN) {
            throw ApiException.badRequest("The super admin cannot be blocked");
        }
        user.setBlocked(blocked);
        audit.log(blocked ? "USER_BLOCKED" : "USER_UNBLOCKED", "USER", id, admin);
        return row(users.save(user));
    }

    public List<ProductRow> products() {
        return projects.findAll(Sort.by(Sort.Direction.DESC, "id")).stream().map(this::row).toList();
    }

    @Transactional
    public ProductRow setHidden(Long id, boolean hidden, User admin) {
        FeedbackProject project = projects.findById(id)
                .orElseThrow(() -> ApiException.notFound("Product not found"));
        project.setHidden(hidden);
        audit.log(hidden ? "PRODUCT_HIDDEN" : "PRODUCT_SHOWN", "PROJECT", id, admin);
        return row(projects.save(project));
    }

    public List<PaymentRow> payments() {
        return orders.findAllByOrderByIdDesc().stream()
                .map(o -> new PaymentRow(o.getId(), o.getProject().getProjectName(), o.getDeveloper().getName(),
                        o.getAmount(), o.getStatus().name(), o.getOrderId(), o.getPaymentId(), o.getCreatedAt()))
                .toList();
    }

    public List<WithdrawalDto> withdrawals() {
        return withdrawals.findAllByOrderByIdDesc().stream().map(WithdrawalDto::of).toList();
    }

    /** Mark a payout as sent, or reject it and put the money back in the wallet. */
    @Transactional
    public WithdrawalDto resolve(Long id, boolean paid, User admin) {
        Withdrawal w = withdrawals.findById(id)
                .orElseThrow(() -> ApiException.notFound("Withdrawal not found"));
        if (w.getStatus() != Withdrawal.Status.REQUESTED) {
            throw ApiException.conflict("This withdrawal was already handled");
        }
        w.setStatus(paid ? Withdrawal.Status.PAID : Withdrawal.Status.REJECTED);
        if (!paid) {
            wallets.credit(w.getUser(), w.getAmount());
        }
        notifications.notify(w.getUser(), "Your withdrawal of ₹" + w.getAmount()
                + (paid ? " has been paid" : " was rejected and returned to your wallet"));
        audit.log(paid ? "WITHDRAWAL_PAID" : "WITHDRAWAL_REJECTED", "PAYMENT", id, admin);
        return WithdrawalDto.of(withdrawals.save(w));
    }

    private static UserRow row(User u) {
        return new UserRow(u.getId(), u.getName(), u.getEmail(), u.getRole().name(), u.isBlocked(),
                u.getReviewerScore());
    }

    private ProductRow row(FeedbackProject p) {
        return new ProductRow(p.getId(), p.getProjectName(), p.getCreatedBy().getName(), p.getPayPerReview(),
                p.getReviewersNeeded(), escrows.findByProjectId(p.getId()).isPresent(), p.isHidden());
    }
}
