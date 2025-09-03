package com.example.quiz_app.controller;

import com.example.quiz_app.dto.QuizCreateDto;
import com.example.quiz_app.entity.Question;
import com.example.quiz_app.entity.Quiz;
import com.example.quiz_app.service.QuizService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/quizzes")
@CrossOrigin(origins = "*")
public class QuizController {
    @Autowired
    private QuizService quizService;

    @PostMapping("/create")
    public ResponseEntity<?> createQuiz(@Valid @RequestBody QuizCreateDto quizCreateDto){
        try{
           Quiz quiz = quizService.createQuiz(quizCreateDto);
           return ResponseEntity.ok(quiz);
        }
        catch(RuntimeException e){
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @GetMapping
    public ResponseEntity<?> getAllQuizzes(){
        List<Quiz> quizzes = quizService.getAllQuizzes();
        List<Map<String, Object>> response = quizzes.stream().map(quiz -> {
            Map<String, Object> quizData = new HashMap<>();
            quizData.put("quiz", quiz);
            quizData.put("questions", quizService.getQuestionsByQuizId(quiz.getId()));
            return quizData;
        }).toList();

        return ResponseEntity.ok(response);
    }
    @GetMapping("/{id}")
    public ResponseEntity<?> getQuiz(@PathVariable Long id){
        Optional<Quiz> quiz = quizService.findById(id);
        if(quiz.isPresent()){
            List<Question> questions = quizService.getQuestionsByQuizId(id);

            Map<String , Object> response = new HashMap<>();
            response.put("quiz",quiz.get());
            response.put("questions",questions);

            return ResponseEntity.ok(response);
        }else{
            return ResponseEntity.notFound().build();
        }
    }
}
