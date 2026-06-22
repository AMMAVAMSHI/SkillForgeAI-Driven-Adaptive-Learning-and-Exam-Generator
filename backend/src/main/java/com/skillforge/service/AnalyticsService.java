package com.skillforge.service;
import com.skillforge.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AnalyticsService {
    private final QuizAttemptRepository attemptRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final CourseRepository courseRepo;
    private final UserRepository userRepo;
    private final QuizRepository quizRepo;

    public Map<String, Object> getStudentAnalytics(Long studentId) {
        Map<String, Object> analytics = new HashMap<>();
        var attempts = attemptRepo.findByStudentId(studentId);
        long totalAttempts = attempts.size();
        long passed = attempts.stream().filter(a -> Boolean.TRUE.equals(a.getPassed())).count();
        double avgScore = attempts.stream().mapToDouble(a -> a.getPercentage().doubleValue()).average().orElse(0);
        var enrollments = enrollmentRepo.findByStudentId(studentId);
        analytics.put("totalAttempts", totalAttempts);
        analytics.put("passedQuizzes", passed);
        analytics.put("failedQuizzes", totalAttempts - passed);
        analytics.put("averageScore", Math.round(avgScore * 10.0) / 10.0);
        analytics.put("enrolledCourses", enrollments.size());
        analytics.put("completedCourses", enrollments.stream().filter(e -> e.getCompletedAt() != null).count());
        // Quiz performance per quiz
        List<Map<String, Object>> quizPerformance = new ArrayList<>();
        Map<Long, List<Double>> quizScores = new HashMap<>();
        for (var attempt : attempts) {
            quizScores.computeIfAbsent(attempt.getQuiz().getId(), k -> new ArrayList<>())
                .add(attempt.getPercentage().doubleValue());
        }
        quizScores.forEach((quizId, scores) -> {
            Map<String, Object> qp = new HashMap<>();
            quizRepo.findById(quizId).ifPresent(q -> qp.put("quizTitle", q.getTitle()));
            qp.put("attempts", scores.size());
            qp.put("bestScore", scores.stream().mapToDouble(Double::doubleValue).max().orElse(0));
            qp.put("avgScore", scores.stream().mapToDouble(Double::doubleValue).average().orElse(0));
            quizPerformance.add(qp);
        });
        analytics.put("quizPerformance", quizPerformance);
        return analytics;
    }

    public Map<String, Object> getInstructorAnalytics(Long instructorId) {
        Map<String, Object> analytics = new HashMap<>();
        var courses = courseRepo.findByInstructor(userRepo.findById(instructorId).orElseThrow());
        long totalStudents = courses.stream()
            .mapToLong(c -> enrollmentRepo.countByCourseId(c.getId())).sum();
        var quizzes = quizRepo.findByInstructorId(instructorId);
        analytics.put("totalCourses", courses.size());
        analytics.put("publishedCourses", courses.stream().filter(c -> Boolean.TRUE.equals(c.getIsPublished())).count());
        analytics.put("totalStudents", totalStudents);
        analytics.put("totalQuizzes", quizzes.size());
        List<Map<String, Object>> courseStats = new ArrayList<>();
        for (var course : courses) {
            Map<String, Object> stat = new HashMap<>();
            stat.put("courseId", course.getId());
            stat.put("courseTitle", course.getTitle());
            stat.put("enrolledCount", enrollmentRepo.countByCourseId(course.getId()));
            courseStats.add(stat);
        }
        analytics.put("courseStats", courseStats);
        return analytics;
    }

    public Map<String, Object> getAdminAnalytics() {
        Map<String, Object> analytics = new HashMap<>();
        analytics.put("totalUsers", userRepo.count());
        analytics.put("totalStudents", userRepo.findByRole(com.skillforge.entity.User.Role.STUDENT).size());
        analytics.put("totalInstructors", userRepo.findByRole(com.skillforge.entity.User.Role.INSTRUCTOR).size());
        analytics.put("totalCourses", courseRepo.count());
        analytics.put("totalQuizzes", quizRepo.count());
        analytics.put("totalAttempts", attemptRepo.count());
        return analytics;
    }
}
