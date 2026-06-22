package com.skillforge.dto;
import lombok.Data;

@Data
public class QuestionDTO {
    private Long id;
    private Long quizId;
    private String questionText;
    private String questionType;
    private String optionA;
    private String optionB;
    private String optionC;
    private String optionD;
    private String correctAnswer;
    private String explanation;
    private Integer marks;
    private Integer orderIndex;
}
