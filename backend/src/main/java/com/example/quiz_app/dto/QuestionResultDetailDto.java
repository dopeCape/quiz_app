package com.example.quiz_app.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class QuestionResultDetailDto {
    private Long questionId;
    private String questionText;
    private List<String> options;
    private int userAnswerIndex;
    private int correctAnswerIndex;
    private boolean isCorrect;
}
