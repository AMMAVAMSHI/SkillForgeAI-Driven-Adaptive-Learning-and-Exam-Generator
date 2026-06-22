package com.skillforge.service;
import com.skillforge.dto.UserDTO;
import com.skillforge.entity.User;
import com.skillforge.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;

    public UserDTO getUserById(Long id) { return toDTO(userRepo.findById(id).orElseThrow()); }

    public UserDTO updateProfile(Long id, UserDTO dto) {
        User user = userRepo.findById(id).orElseThrow();
        if (dto.getFullName() != null) user.setFullName(dto.getFullName());
        if (dto.getBio() != null) user.setBio(dto.getBio());
        if (dto.getGithubUrl() != null) user.setGithubUrl(dto.getGithubUrl());
        if (dto.getLinkedinUrl() != null) user.setLinkedinUrl(dto.getLinkedinUrl());
        if (dto.getProfilePicture() != null) user.setProfilePicture(dto.getProfilePicture());
        return toDTO(userRepo.save(user));
    }

    public void changePassword(Long id, String oldPwd, String newPwd) {
        User user = userRepo.findById(id).orElseThrow();
        if (!passwordEncoder.matches(oldPwd, user.getPassword()))
            throw new RuntimeException("Incorrect current password");
        user.setPassword(passwordEncoder.encode(newPwd));
        userRepo.save(user);
    }

    public List<UserDTO> getAllStudents() {
        return userRepo.findByRole(User.Role.STUDENT).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<UserDTO> getAllInstructors() {
        return userRepo.findByRole(User.Role.INSTRUCTOR).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<UserDTO> getAllUsers() {
        return userRepo.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public void toggleUserStatus(Long id) {
        User user = userRepo.findById(id).orElseThrow();
        user.setIsActive(!user.getIsActive());
        userRepo.save(user);
    }

    public void deleteUser(Long id) { userRepo.deleteById(id); }

    public UserDTO toDTO(User u) {
        UserDTO dto = new UserDTO();
        dto.setId(u.getId()); dto.setUsername(u.getUsername());
        dto.setEmail(u.getEmail()); dto.setFullName(u.getFullName());
        dto.setRole(u.getRole().name()); dto.setProfilePicture(u.getProfilePicture());
        dto.setGithubUrl(u.getGithubUrl()); dto.setLinkedinUrl(u.getLinkedinUrl());
        dto.setBio(u.getBio()); dto.setIsActive(u.getIsActive());
        dto.setCreatedAt(u.getCreatedAt());
        return dto;
    }
}
