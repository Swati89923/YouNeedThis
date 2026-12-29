package com.feedback.feedbackplatform.repository;

import com.feedback.feedbackplatform.model.PaymentOrder;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;
import java.util.Optional;

public interface PaymentOrderRepository extends JpaRepository<PaymentOrder, Long> {

    /** Locked, so the browser callback and the webhook cannot both fund the project. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<PaymentOrder> findByOrderId(String orderId);

    List<PaymentOrder> findAllByOrderByIdDesc();
}
