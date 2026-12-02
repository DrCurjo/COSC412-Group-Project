package com.towsonreviews.backend.repository;

import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.towsonreviews.backend.model.Professor;

public interface ProfessorRepository extends JpaRepository<Professor, Long> {
    // Match a first name, last name, full name, or department, ignoring case.
    @Query("SELECT p FROM Professor p WHERE LOWER(CONCAT(p.firstName, ' ', p.lastName)) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(p.department) LIKE LOWER(CONCAT('%', :query, '%')) ORDER BY p.id")
    List<Professor> searchByNameOrDepartment(@Param("query") String query);
    List<Professor> findAllBy(Pageable pageable);
}
