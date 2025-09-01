package com.example.quiz_app.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class QuestionDto {
    private Long id;

    @NotBlank(message = "Question text is required")
    private String text;

    private String optionA;

    private String optionB;

    private String optionC;

    private String optionD;

    private int correctAnswerIndex;
}
