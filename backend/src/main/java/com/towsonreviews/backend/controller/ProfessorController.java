package com.towsonreviews.backend.controller;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.towsonreviews.backend.model.Professor;
import com.towsonreviews.backend.service.ProfessorService;

// This controller handles professor information, not reviews.
@RestController
@RequestMapping("/api/professors")
public class ProfessorController {
    private final ProfessorService professorService;

    public ProfessorController(ProfessorService professorService) {
        this.professorService = professorService;
    }

    // GET /api/professors: load the professor directory.
    @GetMapping
    public List<Professor> getAllProfessors() {
        return professorService.getAllProfessors();
    }

    // GET /api/professors/search?q=Jordan: search by name or department.
    @GetMapping("/search")
    public List<Professor> searchProfessors(@RequestParam(name="q", defaultValue="") String query) {
        return query.isBlank() ? professorService.getAllProfessors() : professorService.searchProfessors(query.trim());
    }

    // GET /api/professors/featured: load featured cards on the homepage.
    @GetMapping("/featured")
    public List<Professor> getFeaturedProfessors() {
        return professorService.getFeaturedProfessors();
    }

    // GET /api/professors/1: retrieve a single professor or respond with 404.
    @GetMapping("/{professorId}")
    public ResponseEntity<Professor> getProfessor(@PathVariable("professorId") Long id) {
        return professorService.getProfessorById(id).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
