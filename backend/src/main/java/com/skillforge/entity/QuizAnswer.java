package com.skillforge.entity;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "quiz_answers")
@Data @NoArgsConstructor @AllArgsConstructor
public class QuizAnswer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "attempt_id", nullable = false)
    private QuizAttempt attempt;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;
    @Column(name = "selected_answer", length = 500) private String selectedAnswer;
    @Column(name = "is_correct") private Boolean isCorrect = false;
    @Column(name = "marks_obtained") private Integer marksObtained = 0;
}
