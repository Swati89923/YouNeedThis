package com.feedback.feedbackplatform.repository;

import com.feedback.feedbackplatform.model.Withdrawal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WithdrawalRepository extends JpaRepository<Withdrawal, Long> {

    List<Withdrawal> findAllByOrderByIdDesc();

    List<Withdrawal> findByUserIdOrderByIdDesc(Long userId);
}
