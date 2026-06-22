package com.skillforge.entity;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "quiz_attempts")
@Data @NoArgsConstructor @AllArgsConstructor
public class QuizAttempt {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_id", nullable = false)
    private Quiz quiz;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;
    @Column(name = "attempt_number") private Integer attemptNumber = 1;
    @Column(precision = 5, scale = 2) private BigDecimal score = BigDecimal.ZERO;
    @Column(name = "total_marks") private Integer totalMarks = 0;
    @Column(name = "obtained_marks") private Integer obtainedMarks = 0;
    @Column(precision = 5, scale = 2) private BigDecimal percentage = BigDecimal.ZERO;
    private Boolean passed = false;
    @Column(name = "time_taken_minutes") private Integer timeTakenMinutes = 0;
    @Column(name = "started_at") private LocalDateTime startedAt = LocalDateTime.now();
    @Column(name = "submitted_at") private LocalDateTime submittedAt;
    @Enumerated(EnumType.STRING) private Status status = Status.IN_PROGRESS;
    public enum Status { IN_PROGRESS, SUBMITTED, TIMED_OUT }
}
