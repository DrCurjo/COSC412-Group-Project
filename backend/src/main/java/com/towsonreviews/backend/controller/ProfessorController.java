package com.towsonreviews.backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.towsonreviews.backend.model.Review;
import com.towsonreviews.backend.service.ReviewService;

@RestController
@RequestMapping("/api/professors/{professorId}/reviews")
@CrossOrigin(origins = "*")
public class ProfessorController {

    private final ReviewService reviewService;

    public ProfessorController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping
    public List<Review> getReviews(@PathVariable Long professorId) {
        return reviewService.getReviewsByProfessor(professorId);
    }

    @GetMapping("/average")
    public Map<String, Double> getAverageRating(@PathVariable Long professorId) {
        return Map.of("averageRating", reviewService.getAverageRating(professorId));
    }

    @PostMapping
    public ResponseEntity<?> addReview(@PathVariable Long professorId,@RequestBody Map<String, Object> request) {

        try {
            Double rating = Double.valueOf(request.get("rating").toString());
            String reviewText = (String) request.get("reviewText");

            return reviewService.addReview(professorId, rating, reviewText).map(review -> ResponseEntity.ok(review)).orElse(ResponseEntity.notFound().build());

        } catch (IllegalArgumentException | NullPointerException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage() == null ? "Invalid review." : e.getMessage()));
        }
    }
}
