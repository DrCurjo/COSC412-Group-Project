package com.towsonreviews.backend.model;

import java.time.LocalDateTime;
import jakarta.persistence.*;

@Entity
@Table(name = "professor_summary")
public class ProfessorSummary {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "summary_id")
    private Long id;
    @ManyToOne
    @JoinColumn(name = "professor_id", nullable = false)
    private Professor professor;
    @Column(name = "summary_text", nullable = false, columnDefinition = "TEXT")
    private String summaryText;
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public ProfessorSummary() {}
    public ProfessorSummary(Professor professor, String summaryText) {
        this.professor = professor;
        this.summaryText = summaryText;
        this.updatedAt = LocalDateTime.now();
    }
    public Long getId() { return id; }
    public Professor getProfessor() { return professor; }
    public void setProfessor(Professor professor) { this.professor = professor; }
    public String getSummaryText() { return summaryText; }
    public void setSummaryText(String summaryText) { this.summaryText = summaryText; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
