package com.example.quiz_app.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ContestantRegistrationDto {
    @NotBlank(message = "Name is required")
    private String name;

    @Email(message = "Valid Email is required")
    @NotBlank(message = "Email is required")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;
}
