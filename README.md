# 🔥 SkillForge – AI-Driven Adaptive Learning & Exam Generator

## Project Structure
```
skillforge/
├── backend/          ← Spring Boot REST API
├── frontend/         ← React.js SPA
└── database/         ← MySQL Schema
```

---

## ⚡ Quick Setup Guide

### 1. Database Setup (MySQL)
```sql
-- Run schema.sql in MySQL Workbench or terminal:
mysql -u root -p < database/schema.sql
```
Update `backend/src/main/resources/application.properties`:
```
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
openai.api.key=YOUR_OPENAI_KEY   (optional for AI quiz)
```

### 2. Backend (Spring Boot)
Requires: Java 17+, Maven
```bash
cd backend
mvn spring-boot:run
# Runs on http://localhost:8080
```

### 3. Frontend (React)
Requires: Node.js 16+
```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3000
```

---

## 🔐 Default Login Credentials
| Role       | Username      | Password   |
|------------|---------------|------------|
| Admin      | admin         | password   |
| Instructor | instructor1   | password   |
| Student    | student1      | password   |

> ⚠️ The schema.sql inserts hashed passwords using BCrypt.
> Default password hash in schema.sql is for "password".
> To use "admin123" etc., update the hash or change after login.

---

## 🏗️ Architecture
- **Frontend**: React 18, React Router v6, Axios, Chart.js
- **Backend**: Spring Boot 3.2, Spring Security, JWT, JPA/Hibernate
- **Database**: MySQL 8
- **AI**: OpenAI GPT-3.5-turbo

## 📡 API Endpoints

### Auth
- POST /api/auth/login
- POST /api/auth/register

### Student
- GET  /api/student/courses              ← All published courses
- GET  /api/student/courses/enrolled     ← My enrolled courses
- POST /api/student/courses/{id}/enroll
- GET  /api/student/courses/{id}/modules
- GET  /api/student/quizzes              ← Assigned quizzes
- POST /api/student/quizzes/{id}/start
- POST /api/student/attempts/{id}/submit
- GET  /api/student/attempts/{id}/result
- GET  /api/student/analytics
- GET  /api/student/profile
- PUT  /api/student/profile

### Instructor
- GET/POST /api/instructor/courses
- PUT/DELETE /api/instructor/courses/{id}
- POST /api/instructor/courses/{id}/modules
- GET/POST/PUT/DELETE /api/instructor/quizzes
- POST /api/instructor/quizzes/{id}/assign
- POST /api/instructor/quizzes/generate-ai
- GET  /api/instructor/analytics
- GET  /api/instructor/students

### Admin
- GET /api/admin/users
- DELETE /api/admin/users/{id}
- POST /api/admin/users/{id}/toggle-status
- GET /api/admin/analytics

## ✨ Features Implemented
- ✅ JWT Authentication + Role-Based Access
- ✅ Student: Browse & enroll courses, view modules
- ✅ Student: Take timer-based quizzes with auto-submit
- ✅ Student: Quiz result with answer review & explanations
- ✅ Student: Analytics dashboard
- ✅ Instructor: Create/edit courses with modules
- ✅ Instructor: Create quizzes manually
- ✅ Instructor: AI quiz generation (OpenAI GPT)
- ✅ Instructor: Assign quizzes to students
- ✅ Admin: User management (view/activate/delete)
- ✅ Admin: Platform analytics overview
- ✅ Notifications system
- ✅ Profile management with password change
