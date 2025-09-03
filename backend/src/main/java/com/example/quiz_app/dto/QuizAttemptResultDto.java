package com.example.quiz_app.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class QuizAttemptResultDto {
    private Long attemptId;
    private int score;
    private int totalQuestions;
    private Double percentage;
    private LocalDateTime attemptDate;
    private int timeTakenSeconds;
    private List<QuestionResultDetailDto> questionResults;
}
