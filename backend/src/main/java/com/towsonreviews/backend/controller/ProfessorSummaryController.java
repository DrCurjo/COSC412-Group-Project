package com.towsonreviews.backend.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import com.towsonreviews.backend.model.ProfessorSummary;
import com.towsonreviews.backend.service.ProfessorSummaryService;

@RestController
@RequestMapping("/api/professors/{professorId}/summary")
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

    @PostMapping
    public ResponseEntity<?> generateSummary(@PathVariable Long professorId) {
        try {
            return summaryService.generateAndSaveSummary(professorId)
                    .<ResponseEntity<?>>map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.noContent().build());
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(Map.of("error", ex.getReason()));
        } catch (ResourceAccessException ex) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("error", "AI service is unreachable or timed out. Check that FastAPI is running."));
        } catch (RestClientResponseException ex) {
            if (ex.getStatusCode().value() == 503) {
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                        .header("Retry-After", "30")
                        .body(Map.of("error", "AI service is busy. Try again in 30 seconds."));
            }
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("error", "AI service could not generate a summary. Check the FastAPI logs."));
        } catch (RestClientException ex) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("error", "AI service returned an unreadable summary."));
        }
    }
}
