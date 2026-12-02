package com.towsonreviews.backend.controller;

import com.towsonreviews.backend.model.ProfessorSummary;
import com.towsonreviews.backend.service.ProfessorSummaryService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/professors/{professorId}/summary")
@CrossOrigin(origins = "*")
public class ProfessorSummaryController {

    private final ProfessorSummaryService summaryService;

    public ProfessorSummaryController(ProfessorSummaryService summaryService) {
        this.summaryService = summaryService;
    }

    @GetMapping
    public ResponseEntity<ProfessorSummary> getLatestSummary(@PathVariable Long professorId) {
        return summaryService.getLatestSummary(professorId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
