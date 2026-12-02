package com.towsonreviews.backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.towsonreviews.backend.model.Professor;
import com.towsonreviews.backend.service.ProfessorService;
import com.towsonreviews.backend.service.ReviewService;

@RestController
@RequestMapping("/api/professors")
@CrossOrigin(origins = "*")
public class ProfessorController {

    private final ProfessorService professorService;
    private final ReviewService reviewService;

    public ProfessorController(ProfessorService professorService, ReviewService reviewService) {
        this.professorService = professorService;
        this.reviewService = reviewService;
    }

    @GetMapping
    public List<Professor> getProfessors(@RequestParam(required = false) String search) {
        if (search != null && !search.isBlank()) {
            return professorService.searchProfessors(search.trim());
        }
        return professorService.getAllProfessors();
    }

    @GetMapping("/{professorId}")
    public ResponseEntity<Professor> getProfessorById(@PathVariable Integer professorId) {
        return professorService.getProfessorById(professorId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{professorId}/reviews/average")
    public Map<String, Double> getAverageRating(@PathVariable Integer professorId) {
        return Map.of("averageRating", reviewService.getAverageRating(professorId));
    }
}