package com.towsonreviews.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.towsonreviews.backend.model.Review;

public interface ReviewRepository extends JpaRepository<Review, Integer> {

    List<Review> findByProfessor_ProfessorId(Integer professorId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.professor.professorId = :professorId")
    Double findAverageRatingByProfessorId(@Param("professorId") Integer professorId);
}