package com.skillforge.repository;
import com.skillforge.entity.Course;
import com.skillforge.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByInstructor(User instructor);
    List<Course> findByIsPublishedTrue();
    @Query("SELECT c FROM Course c WHERE c.isPublished = true AND (c.title LIKE %:keyword% OR c.description LIKE %:keyword%)")
    List<Course> searchCourses(String keyword);
}
