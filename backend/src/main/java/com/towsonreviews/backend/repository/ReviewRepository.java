package com.towsonreviews.backend.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.towsonreviews.backend.model.Review;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    @Query("SELECT r FROM Review r WHERE r.professor.id = :professorId ORDER BY r.createdAt DESC, r.id DESC")
    List<Review> findByProfessorId(@Param("professorId") Long professorId);
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.professor.id = :professorId")
    Double findAverageRatingByProfessorId(@Param("professorId") Long professorId);
}
