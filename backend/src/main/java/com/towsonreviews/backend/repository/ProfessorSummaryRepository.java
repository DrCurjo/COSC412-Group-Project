package com.towsonreviews.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.towsonreviews.backend.model.ProfessorSummary;

public interface ProfessorSummaryRepository extends JpaRepository<ProfessorSummary, Integer> {

    Optional<ProfessorSummary> findFirstByProfessor_ProfessorIdOrderByUpdatedAtDesc(Integer professorId);
}