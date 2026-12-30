package com.feedback.feedbackplatform.controller;

import com.feedback.feedbackplatform.dto.PublicProduct;
import com.feedback.feedbackplatform.model.FeedbackStatus;
import com.feedback.feedbackplatform.repository.EscrowTransactionRepository;
import com.feedback.feedbackplatform.repository.FeedbackProjectRepository;
import com.feedback.feedbackplatform.repository.FeedbackRepository;
import com.feedback.feedbackplatform.repository.UserRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/** What a signed-out visitor sees on the home page. No names, emails or links. */
@RestController
@RequestMapping("/api/v1/public")
public class PublicController {

    private final FeedbackProjectRepository projects;
    private final EscrowTransactionRepository escrows;
    private final FeedbackRepository feedbacks;
    private final UserRepository users;

    public PublicController(FeedbackProjectRepository projects, EscrowTransactionRepository escrows,
                            FeedbackRepository feedbacks, UserRepository users) {
        this.projects = projects;
        this.escrows = escrows;
        this.feedbacks = feedbacks;
        this.users = users;
    }

    @GetMapping("/products")
    public List<PublicProduct> products() {
        return projects.findByReviewersNeededGreaterThanOrderByIdDesc(0).stream()
                .filter(p -> !p.isHidden() && escrows.findByProjectId(p.getId()).isPresent())
                .limit(6)
                .map(p -> new PublicProduct(p.getId(), p.getProjectName(), p.getDescription(), p.getCategory(),
                        p.getImageData(), p.getPayPerReview(), p.getReviewersNeeded()))
                .toList();
    }

    @GetMapping("/stats")
    public Map<String, Long> stats() {
        return Map.of(
                "members", users.count(),
                "products", projects.count(),
                "reviews", feedbacks.countByStatus(FeedbackStatus.APPROVED));
    }
}
