package com.towsonreviews.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.ResourceAccessException;

import com.towsonreviews.backend.model.ProfessorSummary;
import com.towsonreviews.backend.service.ProfessorSummaryService;

@RestController
@RequestMapping("/api/professors/{professorId}/summary")
@CrossOrigin(origins = "*")
public class ProfessorSummaryController {

    private final ProfessorSummaryService summaryService;

    public ProfessorSummaryController(ProfessorSummaryService summaryService) {
        this.summaryService = summaryService;
    }

    @GetMapping
    public ResponseEntity<ProfessorSummary> getLatestSummary(@PathVariable Integer professorId) {
        return summaryService.getLatestSummary(professorId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> generateSummary(@PathVariable Integer professorId) {
        try {
            return summaryService.generateAndSaveSummary(professorId)
                    .<ResponseEntity<?>>map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.noContent().build());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());
        } catch (ResourceAccessException ex) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body("AI service is unreachable. Make sure FastAPI is running on port 8000.");
        } catch (IllegalStateException ex) {
            HttpStatus status = ex.getMessage() != null && ex.getMessage().contains("status 503")
                    ? HttpStatus.SERVICE_UNAVAILABLE
                    : HttpStatus.BAD_GATEWAY;
            return ResponseEntity.status(status).body(ex.getMessage());
        }
    }
}