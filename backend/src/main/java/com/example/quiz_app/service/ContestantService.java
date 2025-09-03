package com.example.quiz_app.service;

import com.example.quiz_app.dto.ContestantRegistrationDto;
import com.example.quiz_app.entity.Contestant;
import com.example.quiz_app.entity.Quiz;
import com.example.quiz_app.repository.ContestantRepository;
import com.example.quiz_app.repository.QuizRepository;
import jakarta.validation.Valid;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Data
@Service
public class ContestantService {
    @Autowired
    private ContestantRepository contestantRepository;

    @Autowired
    private QuizRepository quizRepository;

    public Contestant registerContestant(@Valid ContestantRegistrationDto registrationDto){
        if(contestantRepository.existsByEmail(registrationDto.getEmail())){
            throw new RuntimeException("Email already exists");
        }

        Contestant contestant = new Contestant();
        contestant.setName(registrationDto.getName());
        contestant.setEmail(registrationDto.getEmail());
        contestant.setPassword(registrationDto.getPassword());

        return contestantRepository.save(contestant);
    }

    public Optional<Contestant> findById(Long id) {
        return contestantRepository.findById(id);
    }
    public Optional<Contestant> findByEmail(String email) {
        return contestantRepository.findByEmail(email);
    }

    public List<Quiz> getAvailableQuizzes() {
        return quizRepository.findAll();
    }
}
