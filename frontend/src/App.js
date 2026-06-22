import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard';
import BrowseCourses from './pages/student/BrowseCourses';
import MyCourses from './pages/student/MyCourses';
import CourseView from './pages/student/CourseView';
import MyQuizzes from './pages/student/MyQuizzes';
import TakeQuiz from './pages/student/TakeQuiz';
import QuizResult from './pages/student/QuizResult';
import StudentAnalytics from './pages/student/StudentAnalytics';
import StudentProfile from './pages/student/StudentProfile';

// Instructor pages
import InstructorDashboard from './pages/instructor/InstructorDashboard';
import ManageCourses from './pages/instructor/ManageCourses';
import CourseEditor from './pages/instructor/CourseEditor';
import ManageQuizzes from './pages/instructor/ManageQuizzes';
import QuizEditor from './pages/instructor/QuizEditor';
import AiQuizGenerator from './pages/instructor/AiQuizGenerator';
import InstructorAnalytics from './pages/instructor/InstructorAnalytics';
import InstructorProfile from './pages/instructor/InstructorProfile';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import AdminCourses from './pages/admin/AdminCourses';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',color:'#6c63ff'}}>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const HomeRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'STUDENT') return <Navigate to="/student/dashboard" replace />;
  if (user.role === 'INSTRUCTOR') return <Navigate to="/instructor/dashboard" replace />;
  if (user.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Student Routes */}
          <Route path="/student/dashboard" element={<ProtectedRoute roles={['STUDENT']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/courses" element={<ProtectedRoute roles={['STUDENT']}><BrowseCourses /></ProtectedRoute>} />
          <Route path="/student/my-courses" element={<ProtectedRoute roles={['STUDENT']}><MyCourses /></ProtectedRoute>} />
          <Route path="/student/courses/:id" element={<ProtectedRoute roles={['STUDENT']}><CourseView /></ProtectedRoute>} />
          <Route path="/student/quizzes" element={<ProtectedRoute roles={['STUDENT']}><MyQuizzes /></ProtectedRoute>} />
          <Route path="/student/quizzes/:id/take" element={<ProtectedRoute roles={['STUDENT']}><TakeQuiz /></ProtectedRoute>} />
          <Route path="/student/attempts/:id/result" element={<ProtectedRoute roles={['STUDENT']}><QuizResult /></ProtectedRoute>} />
          <Route path="/student/analytics" element={<ProtectedRoute roles={['STUDENT']}><StudentAnalytics /></ProtectedRoute>} />
          <Route path="/student/profile" element={<ProtectedRoute roles={['STUDENT']}><StudentProfile /></ProtectedRoute>} />

          {/* Instructor Routes */}
          <Route path="/instructor/dashboard" element={<ProtectedRoute roles={['INSTRUCTOR']}><InstructorDashboard /></ProtectedRoute>} />
          <Route path="/instructor/courses" element={<ProtectedRoute roles={['INSTRUCTOR']}><ManageCourses /></ProtectedRoute>} />
          <Route path="/instructor/courses/new" element={<ProtectedRoute roles={['INSTRUCTOR']}><CourseEditor /></ProtectedRoute>} />
          <Route path="/instructor/courses/:id/edit" element={<ProtectedRoute roles={['INSTRUCTOR']}><CourseEditor /></ProtectedRoute>} />
          <Route path="/instructor/quizzes" element={<ProtectedRoute roles={['INSTRUCTOR']}><ManageQuizzes /></ProtectedRoute>} />
          <Route path="/instructor/quizzes/new" element={<ProtectedRoute roles={['INSTRUCTOR']}><QuizEditor /></ProtectedRoute>} />
          <Route path="/instructor/quizzes/:id/edit" element={<ProtectedRoute roles={['INSTRUCTOR']}><QuizEditor /></ProtectedRoute>} />
          <Route path="/instructor/quizzes/generate-ai" element={<ProtectedRoute roles={['INSTRUCTOR']}><AiQuizGenerator /></ProtectedRoute>} />
          <Route path="/instructor/analytics" element={<ProtectedRoute roles={['INSTRUCTOR']}><InstructorAnalytics /></ProtectedRoute>} />
          <Route path="/instructor/profile" element={<ProtectedRoute roles={['INSTRUCTOR']}><InstructorProfile /></ProtectedRoute>} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['ADMIN']}><ManageUsers /></ProtectedRoute>} />
          <Route path="/admin/courses" element={<ProtectedRoute roles={['ADMIN']}><AdminCourses /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
