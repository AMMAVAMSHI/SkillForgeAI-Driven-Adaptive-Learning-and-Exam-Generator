package com.skillforge.dto;

import lombok.Data;

@Data
public class AiQuizRequest {
    private String topic;
    private String difficulty;       // EASY / MEDIUM / HARD
    private Integer questionCount;   // number of questions
    private Long courseId;
    private Long moduleId;
    private String quizTitle;
    private Integer timeLimitMinutes;
    private Integer passingScore;
}
