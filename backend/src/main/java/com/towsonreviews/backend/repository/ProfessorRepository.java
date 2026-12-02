package com.towsonreviews.backend.repository;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.towsonreviews.backend.model.Professor;

public interface ProfessorRepository extends JpaRepository<Professor, Integer> {

    List<Professor> findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrDepartmentContainingIgnoreCase(String firstName, String lastName, String department);

    List<Professor> findAllBy(Pageable pageable);
}
