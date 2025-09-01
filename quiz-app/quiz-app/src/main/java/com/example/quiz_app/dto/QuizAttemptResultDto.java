package com.example.quiz_app.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class QuizAttemptResultDto {
    private Long attemptId;
    private int score;
    private int totalQuestions;
    private Double percentage;
    private LocalDateTime attemptDate;
}
