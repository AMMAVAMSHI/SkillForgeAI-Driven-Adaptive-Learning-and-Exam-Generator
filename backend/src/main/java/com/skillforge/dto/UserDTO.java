package com.skillforge.dto;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UserDTO {
    private Long id;
    private String username;
    private String email;
    private String fullName;
    private String role;
    private String profilePicture;
    private String githubUrl;
    private String linkedinUrl;
    private String bio;
    private Boolean isActive;
    private LocalDateTime createdAt;
}
