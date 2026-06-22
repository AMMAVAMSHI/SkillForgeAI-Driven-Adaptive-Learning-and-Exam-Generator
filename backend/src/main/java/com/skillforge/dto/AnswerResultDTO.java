package com.skillforge.dto;
import lombok.Data;

@Data
public class AnswerResultDTO {
    private Long questionId;
    private String questionText;
    private String selectedAnswer;
    private String correctAnswer;
    private Boolean isCorrect;
    private Integer marksObtained;
    private String explanation;
}
