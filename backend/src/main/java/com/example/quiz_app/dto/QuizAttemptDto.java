package com.example.quiz_app.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class QuizAttemptDto {
    private Long contestantId;
    private List<Integer> answers;
    private int timeTakenSeconds;
}
