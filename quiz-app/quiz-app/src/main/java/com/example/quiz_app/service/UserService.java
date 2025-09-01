package com.example.quiz_app.service;

import com.example.quiz_app.dto.LoginDto;
import com.example.quiz_app.dto.UserRegistrationDto;
import com.example.quiz_app.entity.User;
import com.example.quiz_app.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;


@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;

    private BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public User registerUser(UserRegistrationDto registrationDto){
        if(userRepository.existsByUsername(registrationDto.getUsername())){
            throw new RuntimeException("Username already exists");
        }

        User user = new User();
        user.setUsername(registrationDto.getUsername());
        user.setPassword(passwordEncoder.encode(registrationDto.getPassword()));

        return userRepository.save(user);
    }
    public Optional<User> loginUser(LoginDto loginDto){
        Optional<User> user = userRepository.findByUsername(loginDto.getUsername());
        if(user.isPresent() && user.get().getPassword().equals(loginDto.getPassword())){
            return user;
        }
        return Optional.empty();
    }
    public Optional<User> findById(Long id){
        return userRepository.findById(id);
    }
}
