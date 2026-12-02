package com.towsonreviews.backend.service;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import com.towsonreviews.backend.model.Professor;
import com.towsonreviews.backend.repository.ProfessorRepository;

@Service
public class ProfessorService {
    private final ProfessorRepository professorRepository;
    public ProfessorService(ProfessorRepository professorRepository) {
        this.professorRepository = professorRepository;
    }
    public List<Professor> getAllProfessors() { return professorRepository.findAll(Sort.by("id")); }
    public Optional<Professor> getProfessorById(Long id) { return professorRepository.findById(id); }
    public List<Professor> searchProfessors(String search) { return professorRepository.searchByNameOrDepartment(search); }
    public List<Professor> getFeaturedProfessors() { return professorRepository.findAllBy(PageRequest.of(0, 3, Sort.by("id"))); }
}
