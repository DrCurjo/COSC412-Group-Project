
package com.towsonreviews.backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.towsonreviews.backend.model.Professor;
import com.towsonreviews.backend.model.Review;
import com.towsonreviews.backend.repository.ProfessorRepository;
import com.towsonreviews.backend.repository.ReviewRepository;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProfessorRepository professorRepository;

    public ReviewService(ReviewRepository reviewRepository, ProfessorRepository professorRepository) {
        this.reviewRepository = reviewRepository;
        this.professorRepository = professorRepository;
    }

    public List<Review> getReviewsByProfessor(Long professorId) {
        return reviewRepository.findByProfessorId(professorId);
    }

    public Double getAverageRating(Long professorId) {
        Double average = reviewRepository.findAverageRatingByProfessorId(professorId);
        return average != null ? average : 0.0;
    }

    public Optional<Review> addReview(Long professorId, Double rating, String reviewText) {

        if (rating == null || rating < 0 || rating > 5) {
            throw new IllegalArgumentException("Rating must be between 0 and 5.");
        }

        if (reviewText == null || reviewText.trim().length() < 10 || reviewText.length() > 800) {
            throw new IllegalArgumentException("Review must contain between 10 and 800 characters.");
        }

        Optional<Professor> professor = professorRepository.findById(professorId);

        if (professor.isEmpty()) {
            return Optional.empty();
        }

        Review review = new Review(professor.get(), rating, reviewText.trim());

        return Optional.of(reviewRepository.save(review));
    }
}
