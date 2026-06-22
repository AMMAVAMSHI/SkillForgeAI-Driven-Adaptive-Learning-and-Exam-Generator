package com.skillforge.entity;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "questions")
@Data @NoArgsConstructor @AllArgsConstructor
public class Question {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_id", nullable = false)
    private Quiz quiz;
    @Column(name = "question_text", nullable = false, columnDefinition = "TEXT")
    private String questionText;
    @Enumerated(EnumType.STRING)
    @Column(name = "question_type")
    private QuestionType questionType = QuestionType.MCQ;
    @Column(name = "option_a", length = 500) private String optionA;
    @Column(name = "option_b", length = 500) private String optionB;
    @Column(name = "option_c", length = 500) private String optionC;
    @Column(name = "option_d", length = 500) private String optionD;
    @Column(name = "correct_answer", nullable = false, length = 500) private String correctAnswer;
    @Column(columnDefinition = "TEXT") private String explanation;
    private Integer marks = 1;
    @Column(name = "order_index") private Integer orderIndex = 0;
    @Column(name = "created_at") private LocalDateTime createdAt = LocalDateTime.now();
    public enum QuestionType { MCQ, SHORT_ANSWER, TRUE_FALSE }
}
