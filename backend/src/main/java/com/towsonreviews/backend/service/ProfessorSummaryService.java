package com.towsonreviews.backend.service;

import java.util.Optional;

import org.springframework.stereotype.Service;

import com.towsonreviews.backend.model.ProfessorSummary;
import com.towsonreviews.backend.repository.ProfessorSummaryRepository;

@Service
public class ProfessorSummaryService {

    private final ProfessorSummaryRepository summaryRepository;

    public ProfessorSummaryService(ProfessorSummaryRepository summaryRepository) {
        this.summaryRepository = summaryRepository;
    }

    public Optional<ProfessorSummary> getLatestSummary(Long professorId) {
        return summaryRepository.findFirstByProfessorIdOrderByUpdatedAtDesc(professorId);
    }

    public ProfessorSummary saveSummary(ProfessorSummary summary) {
        summary.setUpdatedAt(java.time.LocalDateTime.now());
        return summaryRepository.save(summary);
    }
}
