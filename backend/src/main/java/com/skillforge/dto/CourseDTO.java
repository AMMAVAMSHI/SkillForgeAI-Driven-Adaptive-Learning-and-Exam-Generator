package com.skillforge.dto;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CourseDTO {
    private Long id;
    private String title;
    private String description;
    private String difficultyLevel;
    private String thumbnailUrl;
    private Long instructorId;
    private String instructorName;
    private Boolean isPublished;
    private String category;
    private String tags;
    private Integer totalModules;
    private LocalDateTime createdAt;
    private Long enrolledCount;
    private Double progressPercentage;
}
