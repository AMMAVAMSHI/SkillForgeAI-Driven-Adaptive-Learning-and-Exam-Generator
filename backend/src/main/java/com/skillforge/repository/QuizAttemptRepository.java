package com.skillforge.repository;
import com.skillforge.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    List<QuizAttempt> findByStudentIdAndQuizId(Long studentId, Long quizId);
    List<QuizAttempt> findByStudentId(Long studentId);
    List<QuizAttempt> findByQuizId(Long quizId);
    int countByStudentIdAndQuizId(Long studentId, Long quizId);
    @Query("SELECT AVG(a.percentage) FROM QuizAttempt a WHERE a.student.id = :studentId")
    Double avgPercentageByStudent(Long studentId);
}
