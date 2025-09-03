package com.example.quiz_app.controller;

import com.example.quiz_app.dto.ContestantRegistrationDto;
import com.example.quiz_app.entity.Contestant;
import com.example.quiz_app.entity.Quiz;
import com.example.quiz_app.service.ContestantService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/contestants")
@CrossOrigin(origins = "*")
public class ContestantController {

    @Autowired
    private ContestantService contestantService;

    @PostMapping("/register")
    public ResponseEntity<?> registerContestant(@Valid @RequestBody ContestantRegistrationDto registrationDto) {
        try {
            Contestant contestant = contestantService.registerContestant(registrationDto);
            Map<String, Object> response = new HashMap<>();
            response.put("id", contestant.getId());
            response.put("name", contestant.getName());
            response.put("email", contestant.getEmail());
            response.put("message", "Contestant registered successfully");
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginContestant(@Valid @RequestBody Map<String, String> loginData) {
        String email = loginData.get("email");
        String password = loginData.get("password");

        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
        }

        if (password == null || password.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Password is required"));
        }

        Optional<Contestant> contestant = contestantService.findByEmail(email);
        if (contestant.isPresent()) {
            if (contestant.get().getPassword().equals(password)) {
                Map<String, Object> response = new HashMap<>();
                response.put("id", contestant.get().getId());
                response.put("name", contestant.get().getName());
                response.put("email", contestant.get().getEmail());
                response.put("role", "CONTESTANT");
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid credentials"));
            }
        } else {
            return ResponseEntity.badRequest().body(Map.of("error", "Contestant not found"));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getContestant(@PathVariable Long id) {
        Optional<Contestant> contestant = contestantService.findById(id);
        if (contestant.isPresent()) {
            return ResponseEntity.ok(contestant.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/{id}/quizzes")
    public ResponseEntity<List<Quiz>> getAvailableQuizzes(@PathVariable Long id) {
        // Verify contestant exists
        Optional<Contestant> contestant = contestantService.findById(id);
        if (contestant.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        List<Quiz> quizzes = contestantService.getAvailableQuizzes();
        return ResponseEntity.ok(quizzes);
    }
}