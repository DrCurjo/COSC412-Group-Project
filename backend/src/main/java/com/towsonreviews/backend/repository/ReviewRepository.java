package com.towsonreviews.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.towsonreviews.backend.model.Review;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByProfessorId(Long professorId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.professor.id = :professorId")
    Double findAverageRatingByProfessorId(@Param("professorId") Long professorId);
}
