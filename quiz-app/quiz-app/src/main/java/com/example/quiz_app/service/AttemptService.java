package com.example.quiz_app.service;

import com.example.quiz_app.QuizAppApplication;
import com.example.quiz_app.dto.QuizAttemptDto;
import com.example.quiz_app.dto.QuizAttemptResultDto;
import com.example.quiz_app.entity.Contestant;
import com.example.quiz_app.entity.Question;
import com.example.quiz_app.entity.Quiz;
import com.example.quiz_app.entity.QuizAttempt;
import com.example.quiz_app.repository.QuizAttemptRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class AttemptService {
    @Autowired
    private QuizAttemptRepository quizAttemptRepository;

    @Autowired
    private QuizService quizService;

    @Autowired
    private ContestantService contestantService;

    public QuizAttemptResultDto submitAttempt(Long quizId, QuizAttemptDto attemptDto){
        Optional<Quiz> quiz = quizService.findById(quizId);
        if(quiz.isEmpty()){
            throw new RuntimeException("Quiz not found");
        }
        Optional<Contestant> contestant = contestantService.findById(attemptDto.getContestantId());
        if(contestant.isEmpty()){
            throw new RuntimeException("Contestant not found");
        }
        List<QuizAttempt> existingAttempts = quizAttemptRepository
                .findByQuizIdAndContestantId(quizId, attemptDto.getContestantId());
        if (!existingAttempts.isEmpty()) {
            throw new RuntimeException("Quiz already attempted by this contestant");
        }
        List<Question> questions = quizService.getQuestionsByQuizId(quizId);
        if (questions.isEmpty()) {
            throw new RuntimeException("Quiz has no questions");
        }
        int score = calculateScore(questions, attemptDto.getAnswers());

        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuiz(quiz.get());
        attempt.setContestant(contestant.get());
        attempt.setScore(score);
        attempt.setTotalQuestions(questions.size());
        attempt.setAttemptDate(LocalDateTime.now());

        QuizAttempt savedAttempt = quizAttemptRepository.save(attempt);

        double percentage = !questions.isEmpty() ? (double) score/questions.size()*100:0;

        return new QuizAttemptResultDto(savedAttempt.getId(),score, questions.size(),percentage,savedAttempt.getAttemptDate());
    }
    private int calculateScore(List<Question> questions,List<Integer> answers){
        int score = 0;
        for(int i=0;i<Math.min(questions.size(), answers.size());i++){
            if(questions.get(i).getCorrectAnswerIndex() == answers.get(i)){
                score++;
            }
        }
        return score;
    }
    public List<QuizAttempt> getAttemptByContestant(Long contestantId){
        return quizAttemptRepository.findByContestantId(contestantId);
    }
    public Optional<QuizAttempt> getAttemptResult(Long attemptId, Long contestantId) {
        Optional<QuizAttempt> attempt = quizAttemptRepository.findById(attemptId);
        if (attempt.isPresent() && attempt.get().getContestant().getId() == contestantId) {
            return attempt;
        }
        return Optional.empty();
    }

    public List<QuizAttempt> getAttemptsByContestant(Long contestantId) {
        return quizAttemptRepository.findByContestantId(contestantId);
    }
}
