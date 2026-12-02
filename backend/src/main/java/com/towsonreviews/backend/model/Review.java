package com.towsonreviews.backend.model;

import java.time.LocalDateTime;
import jakarta.persistence.*;

@Entity
@Table(name = "review")
public class Review {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "review_id")
    private Long id;
    // Every review references one professor via its foreign key.
    @ManyToOne
    @JoinColumn(name = "professor_id", nullable = false)
    private Professor professor;
    @Column(name = "rating", nullable = false, columnDefinition = "DECIMAL(2,1)")
    private Double rating;
    @Column(name = "review_text", nullable = false, columnDefinition = "TEXT")
    private String reviewText;
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    public Review() {}
    public Review(Professor professor, Double rating, String reviewText) {
        this.professor = professor;
        this.rating = rating;
        this.reviewText = reviewText;
        this.createdAt = LocalDateTime.now();
    }
    public Long getId() { return id; }
    public Professor getProfessor() { return professor; }
    public void setProfessor(Professor professor) { this.professor = professor; }
    public Double getRating() { return rating; }
    public void setRating(Double rating) { this.rating = rating; }
    public String getReviewText() { return reviewText; }
    public void setReviewText(String reviewText) { this.reviewText = reviewText; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
