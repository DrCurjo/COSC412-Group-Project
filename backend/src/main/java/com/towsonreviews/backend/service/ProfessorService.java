package com.towsonreviews.backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import com.towsonreviews.backend.model.Professor;
import com.towsonreviews.backend.repository.ProfessorRepository;

@Service
public class ProfessorService {

    private final ProfessorRepository professorRepository;

    public ProfessorService(ProfessorRepository professorRepository) {
        this.professorRepository = professorRepository;
    }

    public List<Professor> getAllProfessors() {
        return professorRepository.findAll();
    }

    public Optional<Professor> getProfessorById(Integer professorId) {
        return professorRepository.findById(professorId);
    }

    public List<Professor> searchProfessors(String search) {
        return professorRepository.findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrDepartmentContainingIgnoreCase(search, search, search);
    }

    public List<Professor> getFeaturedProfessors() {
        return professorRepository.findAllBy(PageRequest.of(0, 5));
    }
}