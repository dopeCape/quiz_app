package com.example.quiz_app.service;

import com.example.quiz_app.dto.QuestionDto;
import com.example.quiz_app.dto.QuizCreateDto;
import com.example.quiz_app.entity.Question;
import com.example.quiz_app.entity.Quiz;
import com.example.quiz_app.entity.QuizAttempt;
import com.example.quiz_app.entity.User;
import com.example.quiz_app.repository.QuestionRepository;
import com.example.quiz_app.repository.QuizAttemptRepository;
import com.example.quiz_app.repository.QuizRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;


@Service
public class QuizService {
    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private QuizAttemptRepository quizAttemptRepository;

    @Autowired
    private UserService userService;

    @Transactional
    public Quiz createQuiz(QuizCreateDto quizCreateDto) {
        Optional<User> user = userService.findById(quizCreateDto.getCreatedBy());
        if (user.isEmpty()) {
            throw new RuntimeException("User not found");
        }

        Quiz quiz = new Quiz();
        quiz.setTitle(quizCreateDto.getTitle());
        quiz.setDescription(quizCreateDto.getDescription());
        quiz.setCreatedBy(user.get());

        Quiz savedquiz = quizRepository.save(quiz);

        if (quizCreateDto.getQuestions() != null) {
            List<Question> questions = quizCreateDto.getQuestions().stream().map(questionDto -> createQuestion(questionDto, savedquiz)).collect(Collectors.toList());
            questionRepository.saveAll(questions);
        }
        return savedquiz;
    }

    private Question createQuestion(QuestionDto questionDto, Quiz quiz) {
        Question question = new Question();
        question.setQuiz(quiz);
        question.setText(questionDto.getText());
        question.setOptionA(questionDto.getOptionA());
        question.setOptionB(questionDto.getOptionB());
        question.setOptionC(questionDto.getOptionC());
        question.setOptionD(questionDto.getOptionD());
        question.setCorrectAnswerIndex(questionDto.getCorrectAnswerIndex());
        return question;
    }

    public List<Quiz> getAllQuizzes() {
        return quizRepository.findAll();
    }

    public Optional<Quiz> findById(Long id) {
        return quizRepository.findById(id);
    }

    public List<Question> getQuestionsByQuizId(Long quizId) {
        return questionRepository.findByQuizId(quizId);
    }
}
