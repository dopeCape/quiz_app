package com.example.quiz_app.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuizCreateDto {
    @NotBlank(message = "title is required")
    private String title;

    private String description;

    private Long createdBy;

    private List<QuestionDto> questions;
}
