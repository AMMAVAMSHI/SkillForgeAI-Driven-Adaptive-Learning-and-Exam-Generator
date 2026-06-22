package com.skillforge.dto;
import lombok.Data;

@Data
public class ModuleDTO {
    private Long id;
    private Long courseId;
    private String title;
    private String description;
    private String videoUrl;
    private String pdfUrl;
    private String externalResources;
    private String content;
    private Integer orderIndex;
    private Integer durationMinutes;
    private Boolean isPublished;
    private Boolean isCompleted;
}
