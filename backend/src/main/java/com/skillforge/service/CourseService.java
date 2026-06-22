package com.skillforge.service;
import com.skillforge.dto.CourseDTO;
import com.skillforge.entity.Course;
import com.skillforge.entity.Enrollment;
import com.skillforge.entity.User;
import com.skillforge.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CourseService {
    private final CourseRepository courseRepo;
    private final UserRepository userRepo;
    private final EnrollmentRepository enrollmentRepo;

    public List<CourseDTO> getAllPublishedCourses(Long studentId) {
        return courseRepo.findByIsPublishedTrue().stream()
            .map(c -> toDTO(c, studentId)).collect(Collectors.toList());
    }

    public List<CourseDTO> getInstructorCourses(Long instructorId) {
        User instructor = userRepo.findById(instructorId).orElseThrow();
        return courseRepo.findByInstructor(instructor).stream()
            .map(c -> toDTO(c, null)).collect(Collectors.toList());
    }

    public List<CourseDTO> getEnrolledCourses(Long studentId) {
        return enrollmentRepo.findByStudentId(studentId).stream()
            .map(e -> {
                CourseDTO dto = toDTO(e.getCourse(), studentId);
                dto.setProgressPercentage(e.getProgressPercentage().doubleValue());
                return dto;
            }).collect(Collectors.toList());
    }

    public CourseDTO createCourse(CourseDTO dto, Long instructorId) {
        User instructor = userRepo.findById(instructorId).orElseThrow();
        Course course = new Course();
        course.setTitle(dto.getTitle());
        course.setDescription(dto.getDescription());
        course.setCategory(dto.getCategory());
        course.setTags(dto.getTags());
        course.setThumbnailUrl(dto.getThumbnailUrl());
        if (dto.getDifficultyLevel() != null)
            course.setDifficultyLevel(Course.DifficultyLevel.valueOf(dto.getDifficultyLevel()));
        course.setInstructor(instructor);
        course.setIsPublished(dto.getIsPublished() != null ? dto.getIsPublished() : false);
        return toDTO(courseRepo.save(course), null);
    }

    public CourseDTO updateCourse(Long id, CourseDTO dto) {
        Course course = courseRepo.findById(id).orElseThrow();
        course.setTitle(dto.getTitle());
        course.setDescription(dto.getDescription());
        course.setCategory(dto.getCategory());
        course.setTags(dto.getTags());
        course.setThumbnailUrl(dto.getThumbnailUrl());
        if (dto.getDifficultyLevel() != null)
            course.setDifficultyLevel(Course.DifficultyLevel.valueOf(dto.getDifficultyLevel()));
        if (dto.getIsPublished() != null) course.setIsPublished(dto.getIsPublished());
        return toDTO(courseRepo.save(course), null);
    }

    public void deleteCourse(Long id) { courseRepo.deleteById(id); }

    public CourseDTO getCourseById(Long id, Long studentId) {
        Course course = courseRepo.findById(id).orElseThrow();
        return toDTO(course, studentId);
    }

    public CourseDTO enrollStudent(Long courseId, Long studentId) {
        if (enrollmentRepo.existsByStudentIdAndCourseId(studentId, courseId))
            throw new RuntimeException("Already enrolled");
        Course course = courseRepo.findById(courseId).orElseThrow();
        User student = userRepo.findById(studentId).orElseThrow();
        Enrollment enrollment = new Enrollment();
        enrollment.setCourse(course);
        enrollment.setStudent(student);
        enrollmentRepo.save(enrollment);
        return toDTO(course, studentId);
    }

    private CourseDTO toDTO(Course c, Long studentId) {
        CourseDTO dto = new CourseDTO();
        dto.setId(c.getId());
        dto.setTitle(c.getTitle());
        dto.setDescription(c.getDescription());
        dto.setDifficultyLevel(c.getDifficultyLevel() != null ? c.getDifficultyLevel().name() : null);
        dto.setThumbnailUrl(c.getThumbnailUrl());
        dto.setInstructorId(c.getInstructor().getId());
        dto.setInstructorName(c.getInstructor().getFullName());
        dto.setIsPublished(c.getIsPublished());
        dto.setCategory(c.getCategory());
        dto.setTags(c.getTags());
        dto.setTotalModules(c.getModules() != null ? c.getModules().size() : 0);
        dto.setCreatedAt(c.getCreatedAt());
        dto.setEnrolledCount(enrollmentRepo.countByCourseId(c.getId()));
        if (studentId != null) {
            enrollmentRepo.findByStudentIdAndCourseId(studentId, c.getId())
                .ifPresent(e -> dto.setProgressPercentage(e.getProgressPercentage().doubleValue()));
        }
        return dto;
    }
}
