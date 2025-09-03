package com.example.quiz_app.service;

import com.example.quiz_app.dto.QuestionResultDetailDto;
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
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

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
        List<Question> questions = quizService.getQuestionsByQuizId(quizId);
        if (questions.isEmpty()) {
            throw new RuntimeException("Quiz has no questions");
        }

        List<QuestionResultDetailDto> questionResults = new ArrayList<>();
        int score = 0;

        for(int i=0; i<questions.size(); i++){
            Question question = questions.get(i);
            int submittedAnswer = (i < attemptDto.getAnswers().size()) ? attemptDto.getAnswers().get(i) : -1; // -1 for unanswered
            boolean isCorrect = (question.getCorrectAnswerIndex() == submittedAnswer);

            if(isCorrect){
                score++;
            }

            questionResults.add(new QuestionResultDetailDto(
                question.getId(),
                question.getText(),
                List.of(question.getOptionA(), question.getOptionB(), question.getOptionC(), question.getOptionD()),
                submittedAnswer,
                question.getCorrectAnswerIndex(),
                isCorrect
            ));
        }

        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuiz(quiz.get());
        attempt.setContestant(contestant.get());
        attempt.setScore(score);
        attempt.setTotalQuestions(questions.size());
        attempt.setAttemptDate(LocalDateTime.now());
        attempt.setTimeTakenSeconds(attemptDto.getTimeTakenSeconds());
        attempt.setSubmittedAnswers(attemptDto.getAnswers());

        QuizAttempt savedAttempt = quizAttemptRepository.save(attempt);

        double percentage = !questions.isEmpty() ? (double) score/questions.size()*100:0;

        return new QuizAttemptResultDto(savedAttempt.getId(),score, questions.size(),percentage,savedAttempt.getAttemptDate(), savedAttempt.getTimeTakenSeconds(), questionResults);
    }
    
    public List<QuizAttempt> getAttemptByContestant(Long contestantId){
        return quizAttemptRepository.findByContestantId(contestantId);
    }
    public QuizAttemptResultDto getAttemptResult(Long attemptId, Long contestantId) {
        Optional<QuizAttempt> attemptOptional = quizAttemptRepository.findById(attemptId);
        if (attemptOptional.isEmpty() || attemptOptional.get().getContestant().getId() != contestantId) {
            throw new RuntimeException("Quiz attempt not found or access denied");
        }

        QuizAttempt attempt = attemptOptional.get();
        Quiz quiz = attempt.getQuiz();
        List<Question> questions = quizService.getQuestionsByQuizId(quiz.getId());

        List<QuestionResultDetailDto> questionResults = new ArrayList<>();
        int score = 0;

        for (int i = 0; i < questions.size(); i++) {
            Question question = questions.get(i);
            int submittedAnswer = (i < attempt.getSubmittedAnswers().size()) ? attempt.getSubmittedAnswers().get(i) : -1;
            boolean isCorrect = (question.getCorrectAnswerIndex() == submittedAnswer);

            if (isCorrect) {
                score++;
            }

            questionResults.add(new QuestionResultDetailDto(
                    question.getId(),
                    question.getText(),
                    List.of(question.getOptionA(), question.getOptionB(), question.getOptionC(), question.getOptionD()),
                    submittedAnswer,
                    question.getCorrectAnswerIndex(),
                    isCorrect
            ));
        }

        double percentage = !questions.isEmpty() ? (double) score / questions.size() * 100 : 0;

        return new QuizAttemptResultDto(
                attempt.getId(),
                score,
                questions.size(),
                percentage,
                attempt.getAttemptDate(),
                attempt.getTimeTakenSeconds(),
                questionResults
        );
    }

    public List<QuizAttempt> getAttemptsByContestant(Long contestantId) {
        return quizAttemptRepository.findByContestantId(contestantId);
    }
}
