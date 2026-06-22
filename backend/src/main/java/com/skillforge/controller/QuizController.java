package com.skillforge.controller;
import com.skillforge.dto.*;
import com.skillforge.service.QuizService;
import com.skillforge.service.OpenAiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import com.skillforge.repository.UserRepository;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class QuizController {
    private final QuizService quizService;
    private final OpenAiService openAiService;
    private final UserRepository userRepo;

    private Long getUserId(UserDetails ud) {
        return userRepo.findByUsername(ud.getUsername()).orElseThrow().getId();
    }

    // Instructor
    @GetMapping("/instructor/quizzes")
    public ResponseEntity<ApiResponse<List<QuizDTO>>> getInstructorQuizzes(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(quizService.getInstructorQuizzes(getUserId(ud))));
    }

    @PostMapping("/instructor/quizzes")
    public ResponseEntity<ApiResponse<QuizDTO>> createQuiz(@RequestBody QuizDTO dto, @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success("Quiz created", quizService.createQuiz(dto, getUserId(ud))));
    }

    @PutMapping("/instructor/quizzes/{id}")
    public ResponseEntity<ApiResponse<QuizDTO>> updateQuiz(@PathVariable Long id, @RequestBody QuizDTO dto) {
        return ResponseEntity.ok(ApiResponse.success("Quiz updated", quizService.updateQuiz(id, dto)));
    }

    @DeleteMapping("/instructor/quizzes/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteQuiz(@PathVariable Long id) {
        quizService.deleteQuiz(id);
        return ResponseEntity.ok(ApiResponse.success("Quiz deleted", null));
    }

    @PostMapping("/instructor/quizzes/{id}/assign")
    public ResponseEntity<ApiResponse<Void>> assignQuiz(@PathVariable Long id, @RequestBody List<Long> studentIds) {
        quizService.assignQuizToStudents(id, studentIds);
        return ResponseEntity.ok(ApiResponse.success("Quiz assigned", null));
    }

    @PostMapping("/instructor/quizzes/generate-ai")
    public ResponseEntity<ApiResponse<QuizDTO>> generateAiQuiz(@RequestBody AiQuizRequest req, @AuthenticationPrincipal UserDetails ud) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Quiz generated", openAiService.generateQuiz(req, getUserId(ud))));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("AI generation failed: " + e.getMessage()));
        }
    }

    @GetMapping("/instructor/quizzes/{id}")
    public ResponseEntity<ApiResponse<QuizDTO>> getQuiz(@PathVariable Long id, @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(quizService.getQuizById(id, getUserId(ud))));
    }

    // Student
    @GetMapping("/student/quizzes")
    public ResponseEntity<ApiResponse<List<QuizDTO>>> getStudentQuizzes(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(quizService.getStudentAssignedQuizzes(getUserId(ud))));
    }

    @GetMapping("/student/quizzes/{id}")
    public ResponseEntity<ApiResponse<QuizDTO>> getStudentQuiz(@PathVariable Long id, @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(quizService.getQuizById(id, getUserId(ud))));
    }

    @PostMapping("/student/quizzes/{id}/start")
    public ResponseEntity<ApiResponse<QuizAttemptDTO>> startAttempt(@PathVariable Long id, @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(quizService.startAttempt(id, getUserId(ud))));
    }

    @PostMapping("/student/attempts/{attemptId}/submit")
    public ResponseEntity<ApiResponse<QuizAttemptDTO>> submitAttempt(@PathVariable Long attemptId, @RequestBody Map<Long, String> answers) {
        return ResponseEntity.ok(ApiResponse.success("Quiz submitted", quizService.submitAttempt(attemptId, answers)));
    }

    @GetMapping("/student/attempts/{attemptId}/result")
    public ResponseEntity<ApiResponse<QuizAttemptDTO>> getResult(@PathVariable Long attemptId) {
        return ResponseEntity.ok(ApiResponse.success(quizService.getAttemptResult(attemptId)));
    }
}
