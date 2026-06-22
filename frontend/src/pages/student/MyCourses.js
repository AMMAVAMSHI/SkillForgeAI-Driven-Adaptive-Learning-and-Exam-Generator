import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StudentLayout } from '../../layouts/SidebarLayout';
import { PageHeader, CourseCard, Spinner, EmptyState, Button } from '../../components/common/UI';
import { studentCourseAPI } from '../../services/api';

export default function MyCourses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentCourseAPI.getEnrolled().then(r => setCourses(r.data.data || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <StudentLayout><Spinner /></StudentLayout>;

  return (
    <StudentLayout>
      <PageHeader
        title="My Courses"
        subtitle="Continue your learning journey"
        action={<Button onClick={() => navigate('/student/courses')}>+ Browse More</Button>}
      />
      {courses.length === 0 ? (
        <EmptyState
          icon="🎒"
          title="You haven't enrolled in any courses"
          description="Browse and enroll to get started"
          action={<Button onClick={() => navigate('/student/courses')}>Browse Courses</Button>}
        />
      ) : (
        <>
          <div style={{ marginBottom: 16, fontSize: 13, color: '#8892a4' }}>{courses.length} enrolled course{courses.length !== 1 ? 's' : ''}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {courses.map(course => (
              <CourseCard key={course.id} course={course} enrolled onClick={() => navigate(`/student/courses/${course.id}`)} />
            ))}
          </div>
        </>
      )}
    </StudentLayout>
  );
}
