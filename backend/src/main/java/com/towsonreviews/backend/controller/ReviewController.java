package com.towsonreviews.backend.controller;

import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.towsonreviews.backend.model.Review;
import com.towsonreviews.backend.service.ReviewService;
import com.towsonreviews.backend.service.ProfessorService;

// All review endpoints live here, removing the duplicate controller mappings.
@RestController
@RequestMapping("/api/professors/{professorId}/reviews")
public class ReviewController {
    private final ReviewService reviewService;
    private final ProfessorService professorService;

    public ReviewController(ReviewService reviewService, ProfessorService professorService) {
        this.reviewService = reviewService;
        this.professorService = professorService;
    }

    // Retrieve the reviews for the selected professor.
    @GetMapping
    public ResponseEntity<List<Review>> getReviews(@PathVariable("professorId") Long professorId) {
        if (professorService.getProfessorById(professorId).isEmpty()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(reviewService.getReviewsByProfessor(professorId));
    }

    // Ask the database for the average, rather than using the AI's sentiment rating.
    @GetMapping("/average")
    public ResponseEntity<?> getAverageRating(@PathVariable("professorId") Long professorId) {
        if (professorService.getProfessorById(professorId).isEmpty()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("averageRating", reviewService.getAverageRating(professorId)));
    }

    // Validate the JSON request and save the review through the service and JPA repository.
    @PostMapping
    public ResponseEntity<?> addReview(@PathVariable("professorId") Long professorId, @RequestBody Map<String,Object> request) {
        try {
            Object rawRating = request.get("rating");
            Object rawText = request.get("reviewText");
            if (!(rawRating instanceof Number) || !(rawText instanceof String)) {
                return ResponseEntity.badRequest().body(Map.of("error", "A numeric rating and review text are required."));
            }
            Double rating = ((Number) rawRating).doubleValue();
            if (!Double.isFinite(rating)) throw new IllegalArgumentException("Rating must be a finite number.");
            String text = ((String) rawText).trim();
            var saved = reviewService.addReview(professorId, rating, text);
            if (saved.isEmpty()) return ResponseEntity.notFound().build();
            return ResponseEntity.status(201).body(saved.get());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage() == null ? "Invalid review." : e.getMessage()));
        }
    }
}
