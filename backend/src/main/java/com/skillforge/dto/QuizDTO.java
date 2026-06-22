package com.skillforge.dto;
import lombok.Data;
import java.util.List;

@Data
public class QuizDTO {
    private Long id;
    private String title;
    private String description;
    private Long courseId;
    private String courseName;
    private Long moduleId;
    private Long instructorId;
    private Integer timeLimitMinutes;
    private Integer passingScore;
    private Integer maxAttempts;
    private String difficultyLevel;
    private Boolean isPublished;
    private Boolean aiGenerated;
    private List<QuestionDTO> questions;
    private Integer attemptCount;
    private Boolean canAttempt;
}
