package com.towsonreviews.backend.service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import com.towsonreviews.backend.model.Professor;
import com.towsonreviews.backend.model.ProfessorSummary;
import com.towsonreviews.backend.model.Review;
import com.towsonreviews.backend.repository.ProfessorSummaryRepository;

@Service
public class ProfessorSummaryService {

    private static final int MAX_SUMMARY_LENGTH = 2000;

    private final ProfessorSummaryRepository summaryRepository;
    private final ProfessorService professorService;
    private final ReviewService reviewService;
    private final RestClient restClient;
    private final String aiServiceUrl;

    public ProfessorSummaryService(
            ProfessorSummaryRepository summaryRepository,
            ProfessorService professorService,
            ReviewService reviewService,
            @Value("${ai.service.url:http://127.0.0.1:8000}") String aiServiceUrl) {
        this.summaryRepository = summaryRepository;
        this.professorService = professorService;
        this.reviewService = reviewService;
        this.aiServiceUrl = aiServiceUrl.strip().replaceFirst("/+$", "");
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(5));
        requestFactory.setReadTimeout(Duration.ofSeconds(60));
        this.restClient = RestClient.builder()
                .requestFactory(requestFactory)
                .build();
    }

    public Optional<ProfessorSummary> getLatestSummary(Long professorId) {
        return summaryRepository.findFirstByProfessor_IdOrderByUpdatedAtDescIdDesc(professorId);
    }

    public ProfessorSummary saveSummary(ProfessorSummary summary) {
        summary.setUpdatedAt(LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS));
        return summaryRepository.save(summary);
    }

    public Optional<ProfessorSummary> generateAndSaveSummary(Long professorId) {
        Professor professor = professorService.getProfessorById(professorId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Professor not found."));

        List<String> reviewTexts = reviewService.getReviewsByProfessor(professorId).stream()
                .map(Review::getReviewText)
                .filter(text -> text != null && !text.isBlank())
                .limit(100)
                .toList();

        if (reviewTexts.size() < 3) {
            return Optional.empty();
        }

        String fullName = (professor.getFirstName() + " " + professor.getLastName()).trim();
        Map<String, Object> requestBody = Map.of(
                "name", fullName,
                "reviews", reviewTexts
        );

        SummarizeResponse aiResponse = restClient.post()
                .uri(aiServiceUrl + "/summarize")
                .contentType(MediaType.APPLICATION_JSON)
                .body(requestBody)
                .retrieve()
                .body(SummarizeResponse.class);

        if (aiResponse == null || aiResponse.summary() == null || aiResponse.summary().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI service returned an empty summary.");
        }

        String formattedText = formatSummaryText(aiResponse);
        ProfessorSummary summary = new ProfessorSummary(professor, formattedText);
        return Optional.of(saveSummary(summary));
    }

    private String formatSummaryText(SummarizeResponse response) {
        StringBuilder sb = new StringBuilder();
        if (response.summary() != null && !response.summary().isBlank()) {
            sb.append(response.summary().trim());
        }
        if (response.rating() != null) {
            sb.append("\n\nAI Rating: ").append(response.rating()).append(" / 5.0");
        }
        if (response.pros() != null && !response.pros().isEmpty()) {
            sb.append("\n\nPros:\n- ").append(String.join("\n- ", response.pros()));
        }
        if (response.cons() != null && !response.cons().isEmpty()) {
            sb.append("\n\nCons:\n- ").append(String.join("\n- ", response.cons()));
        }

        String result = sb.toString();
        if (result.length() <= MAX_SUMMARY_LENGTH) {
            return result;
        }
        return result.substring(0, MAX_SUMMARY_LENGTH - 3) + "...";
    }

    public record SummarizeResponse(String summary, List<String> pros, List<String> cons, Double rating) {
    }
}
