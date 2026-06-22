package com.skillforge.dto;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
public class QuizAttemptDTO {
    private Long id;
    private Long quizId;
    private String quizTitle;
    private Long studentId;
    private Integer attemptNumber;
    private BigDecimal score;
    private Integer totalMarks;
    private Integer obtainedMarks;
    private BigDecimal percentage;
    private Boolean passed;
    private Integer timeTakenMinutes;
    private LocalDateTime startedAt;
    private LocalDateTime submittedAt;
    private String status;
    private List<AnswerResultDTO> answers;
}
