package com.skillforge.repository;
import com.skillforge.entity.QuizAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuizAssignmentRepository extends JpaRepository<QuizAssignment, Long> {
    List<QuizAssignment> findByStudentId(Long studentId);
    List<QuizAssignment> findByQuizId(Long quizId);
    boolean existsByQuizIdAndStudentId(Long quizId, Long studentId);
}
