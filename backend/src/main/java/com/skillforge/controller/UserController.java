package com.skillforge.controller;
import com.skillforge.dto.*;
import com.skillforge.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import com.skillforge.repository.UserRepository;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;
    private final AnalyticsService analyticsService;
    private final NotificationService notificationService;
    private final UserRepository userRepo;

    private Long getUserId(UserDetails ud) {
        return userRepo.findByUsername(ud.getUsername()).orElseThrow().getId();
    }

    @GetMapping("/student/profile")
    public ResponseEntity<ApiResponse<UserDTO>> getProfile(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(userService.getUserById(getUserId(ud))));
    }

    @PutMapping("/student/profile")
    public ResponseEntity<ApiResponse<UserDTO>> updateProfile(@RequestBody UserDTO dto, @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success("Profile updated", userService.updateProfile(getUserId(ud), dto)));
    }

    @PostMapping("/student/profile/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(@RequestBody Map<String, String> body, @AuthenticationPrincipal UserDetails ud) {
        userService.changePassword(getUserId(ud), body.get("oldPassword"), body.get("newPassword"));
        return ResponseEntity.ok(ApiResponse.success("Password changed", null));
    }

    @GetMapping("/student/analytics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStudentAnalytics(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(analyticsService.getStudentAnalytics(getUserId(ud))));
    }

    @GetMapping("/student/notifications")
    public ResponseEntity<ApiResponse<?>> getNotifications(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(notificationService.getNotifications(getUserId(ud))));
    }

    @PostMapping("/student/notifications/mark-read")
    public ResponseEntity<ApiResponse<Void>> markRead(@AuthenticationPrincipal UserDetails ud) {
        notificationService.markAllRead(getUserId(ud));
        return ResponseEntity.ok(ApiResponse.success("Marked as read", null));
    }

    // Instructor
    @GetMapping("/instructor/profile")
    public ResponseEntity<ApiResponse<UserDTO>> getInstructorProfile(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(userService.getUserById(getUserId(ud))));
    }

    @PutMapping("/instructor/profile")
    public ResponseEntity<ApiResponse<UserDTO>> updateInstructorProfile(@RequestBody UserDTO dto, @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success("Profile updated", userService.updateProfile(getUserId(ud), dto)));
    }

    @GetMapping("/instructor/analytics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getInstructorAnalytics(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(analyticsService.getInstructorAnalytics(getUserId(ud))));
    }

    @GetMapping("/instructor/students")
    public ResponseEntity<ApiResponse<List<UserDTO>>> getStudents() {
        return ResponseEntity.ok(ApiResponse.success(userService.getAllStudents()));
    }

    // Admin
    @GetMapping("/admin/users")
    public ResponseEntity<ApiResponse<List<UserDTO>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success(userService.getAllUsers()));
    }

    @GetMapping("/admin/students")
    public ResponseEntity<ApiResponse<List<UserDTO>>> adminGetStudents() {
        return ResponseEntity.ok(ApiResponse.success(userService.getAllStudents()));
    }

    @GetMapping("/admin/instructors")
    public ResponseEntity<ApiResponse<List<UserDTO>>> adminGetInstructors() {
        return ResponseEntity.ok(ApiResponse.success(userService.getAllInstructors()));
    }

    @DeleteMapping("/admin/users/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success("User deleted", null));
    }

    @PostMapping("/admin/users/{id}/toggle-status")
    public ResponseEntity<ApiResponse<Void>> toggleStatus(@PathVariable Long id) {
        userService.toggleUserStatus(id);
        return ResponseEntity.ok(ApiResponse.success("Status toggled", null));
    }

    @GetMapping("/admin/analytics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAdminAnalytics() {
        return ResponseEntity.ok(ApiResponse.success(analyticsService.getAdminAnalytics()));
    }
}
