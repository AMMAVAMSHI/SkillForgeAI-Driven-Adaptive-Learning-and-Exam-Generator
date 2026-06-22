package com.skillforge.controller;
import com.skillforge.dto.*;
import com.skillforge.service.CourseService;
import com.skillforge.service.ModuleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import com.skillforge.repository.UserRepository;
import java.util.List;

@RestController
@RequiredArgsConstructor
public class CourseController {
    private final CourseService courseService;
    private final ModuleService moduleService;
    private final UserRepository userRepo;

    private Long getUserId(UserDetails ud) {
        return userRepo.findByUsername(ud.getUsername()).orElseThrow().getId();
    }

    // Public/Student - browse all courses
    @GetMapping("/student/courses")
    public ResponseEntity<ApiResponse<List<CourseDTO>>> getAllCourses(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(courseService.getAllPublishedCourses(getUserId(ud))));
    }

    @GetMapping("/student/courses/enrolled")
    public ResponseEntity<ApiResponse<List<CourseDTO>>> getEnrolledCourses(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(courseService.getEnrolledCourses(getUserId(ud))));
    }

    @PostMapping("/student/courses/{courseId}/enroll")
    public ResponseEntity<ApiResponse<CourseDTO>> enroll(@PathVariable Long courseId, @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success("Enrolled successfully", courseService.enrollStudent(courseId, getUserId(ud))));
    }

    @GetMapping("/student/courses/{id}")
    public ResponseEntity<ApiResponse<CourseDTO>> getCourse(@PathVariable Long id, @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(courseService.getCourseById(id, getUserId(ud))));
    }

    @GetMapping("/student/courses/{courseId}/modules")
    public ResponseEntity<ApiResponse<List<ModuleDTO>>> getCourseModules(@PathVariable Long courseId) {
        return ResponseEntity.ok(ApiResponse.success(moduleService.getCourseModules(courseId)));
    }

    // Instructor
    @GetMapping("/instructor/courses")
    public ResponseEntity<ApiResponse<List<CourseDTO>>> getInstructorCourses(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(courseService.getInstructorCourses(getUserId(ud))));
    }

    @PostMapping("/instructor/courses")
    public ResponseEntity<ApiResponse<CourseDTO>> createCourse(@RequestBody CourseDTO dto, @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success("Course created", courseService.createCourse(dto, getUserId(ud))));
    }

    @PutMapping("/instructor/courses/{id}")
    public ResponseEntity<ApiResponse<CourseDTO>> updateCourse(@PathVariable Long id, @RequestBody CourseDTO dto) {
        return ResponseEntity.ok(ApiResponse.success("Course updated", courseService.updateCourse(id, dto)));
    }

    @DeleteMapping("/instructor/courses/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCourse(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return ResponseEntity.ok(ApiResponse.success("Course deleted", null));
    }

    @PostMapping("/instructor/courses/{courseId}/modules")
    public ResponseEntity<ApiResponse<ModuleDTO>> createModule(@PathVariable Long courseId, @RequestBody ModuleDTO dto) {
        dto.setCourseId(courseId);
        return ResponseEntity.ok(ApiResponse.success("Module created", moduleService.createModule(dto)));
    }

    @PutMapping("/instructor/modules/{id}")
    public ResponseEntity<ApiResponse<ModuleDTO>> updateModule(@PathVariable Long id, @RequestBody ModuleDTO dto) {
        return ResponseEntity.ok(ApiResponse.success("Module updated", moduleService.updateModule(id, dto)));
    }

    @DeleteMapping("/instructor/modules/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteModule(@PathVariable Long id) {
        moduleService.deleteModule(id);
        return ResponseEntity.ok(ApiResponse.success("Module deleted", null));
    }

    // Admin - all courses
    @GetMapping("/admin/courses")
    public ResponseEntity<ApiResponse<List<CourseDTO>>> adminGetAllCourses() {
        return ResponseEntity.ok(ApiResponse.success(courseService.getAllPublishedCourses(null)));
    }
}
