package com.example.quiz_app.repository;

import com.example.quiz_app.entity.Contestant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ContestantRepository extends JpaRepository<Contestant, Long> {
    Optional<Contestant> findByEmail(String email);
    boolean existsByEmail(String email);

    Optional<Contestant> findById(Long id);
    boolean existsById(Long id);
}
