package com.skillforge.skillforge_backend.controllers;

import com.skillforge.skillforge_backend.models.*;
import com.skillforge.skillforge_backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@CrossOrigin(origins = "http://localhost:3000", maxAge = 3600, allowCredentials = "true")
@RestController
@RequestMapping("/api/quizzes")
public class QuizController {

    @Autowired 
    QuizRepository quizRepository;
    
    @Autowired 
    ResultRepository resultRepository;

    @Autowired
    CourseRepository courseRepository; // Necessary for automatic difficulty mapping

    // FEATURE 1: CREATE OR UPDATE QUIZ (Now with Auto-Difficulty)
    @PostMapping("/create")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<?> createQuiz(@RequestBody Quiz quiz) {
        // Link questions to the quiz object
        if (quiz.getQuestions() != null) {
            quiz.getQuestions().forEach(q -> q.setQuiz(quiz));
        }
        
        // AUTO-FETCH: Get difficulty from the Course and apply it to the Quiz
        Optional<Course> courseData = courseRepository.findById(quiz.getCourseId());
        if (courseData.isPresent()) {
            quiz.setDifficulty(courseData.get().getDifficulty());
        }
        
        // Check if quiz for this course already exists to update it
        Quiz existingQuiz = quizRepository.findByCourseId(quiz.getCourseId());
        if (existingQuiz != null) {
            quiz.setId(existingQuiz.getId());
        }
        
        quizRepository.save(quiz);
        return ResponseEntity.ok("Quiz Published Successfully!");
    }

    // FEATURE 2: GET QUIZ BY COURSE ID
    @GetMapping("/course/{courseId}")
    public ResponseEntity<Quiz> getQuizByCourse(@PathVariable Long courseId) {
        Quiz quiz = quizRepository.findByCourseId(courseId);
        return ResponseEntity.ok(quiz);
    }

    // FEATURE 3: SUBMIT QUIZ RESULT
        @PostMapping("/submit")
        @PreAuthorize("hasRole('STUDENT') or hasRole('INSTRUCTOR') or hasRole('ADMIN')")
        public ResponseEntity<?> submitResult(@RequestBody QuizResult result) {
            resultRepository.save(result);
            return ResponseEntity.ok("Score saved!");
        }

    // FEATURE 4: GET USER PERFORMANCE
    @GetMapping("/performance/{userId}")
    public ResponseEntity<Double> getPerformance(@PathVariable Long userId) {
        List<QuizResult> results = resultRepository.findByUserId(userId);
        if (results.isEmpty()) return ResponseEntity.ok(0.0);
        
        double avg = results.stream()
                            .mapToInt(QuizResult::getScore) 
                            .average()
                            .orElse(0.0);
        return ResponseEntity.ok(avg);
    }
}