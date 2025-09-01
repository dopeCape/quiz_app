package com.example.quiz_app.controller;

import com.example.quiz_app.dto.QuizAttemptDto;
import com.example.quiz_app.dto.QuizAttemptResultDto;
import com.example.quiz_app.entity.QuizAttempt;
import com.example.quiz_app.service.AttemptService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/attempts")
@CrossOrigin(origins = "*")
public class AttemptController {

    @Autowired
    private AttemptService attemptService;

    @PostMapping("/quiz/{quizId}")
    public ResponseEntity<?> submitAttempt(@PathVariable Long quizId, @RequestBody QuizAttemptDto attemptDto) {
        try {
            QuizAttemptResultDto result = attemptService.submitAttempt(quizId, attemptDto);
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/contestant/{contestantId}")
    public ResponseEntity<List<QuizAttempt>> getContestantAttempts(@PathVariable Long contestantId) {
        List<QuizAttempt> attempts = attemptService.getAttemptsByContestant(contestantId);
        return ResponseEntity.ok(attempts);
    }

    @GetMapping("/{attemptId}/result")
    public ResponseEntity<?> getAttemptResult(@PathVariable Long attemptId, @RequestParam Long contestantId) {
        Optional<QuizAttempt> attempt = attemptService.getAttemptResult(attemptId, contestantId);
        if (attempt.isPresent()) {
            return ResponseEntity.ok(attempt.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}