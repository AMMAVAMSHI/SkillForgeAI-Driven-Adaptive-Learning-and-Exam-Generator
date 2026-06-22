package com.skillforge.service;

import com.skillforge.dto.*;
import com.skillforge.entity.*;
import com.skillforge.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class QuizService {

    private final QuizRepository quizRepo;
    private final QuestionRepository questionRepo;
    private final QuizAttemptRepository attemptRepo;
    private final QuizAnswerRepository answerRepo;
    private final QuizAssignmentRepository assignmentRepo;
    private final UserRepository userRepo;
    private final CourseRepository courseRepo;
    private final NotificationRepository notificationRepo;

    // ─── CREATE QUIZ ────────────────────────────────────────────────────────────
    public QuizDTO createQuiz(QuizDTO dto, Long instructorId) {
        Quiz quiz = new Quiz();
        quiz.setTitle(dto.getTitle());
        quiz.setDescription(dto.getDescription());
        quiz.setInstructor(userRepo.findById(instructorId).orElseThrow());
        if (dto.getCourseId() != null)
            quiz.setCourse(courseRepo.findById(dto.getCourseId()).orElse(null));
        quiz.setTimeLimitMinutes(dto.getTimeLimitMinutes() != null ? dto.getTimeLimitMinutes() : 30);
        quiz.setPassingScore(dto.getPassingScore()     != null ? dto.getPassingScore()     : 60);
        quiz.setMaxAttempts(dto.getMaxAttempts()       != null ? dto.getMaxAttempts()       : 3);
        if (dto.getDifficultyLevel() != null)
            quiz.setDifficultyLevel(Quiz.DifficultyLevel.valueOf(dto.getDifficultyLevel()));
        quiz.setIsPublished(dto.getIsPublished()   != null ? dto.getIsPublished()   : false);
        quiz.setAiGenerated(dto.getAiGenerated()   != null ? dto.getAiGenerated()   : false);

        Quiz saved = quizRepo.save(quiz);
        quizRepo.flush(); // make sure the quiz row exists before inserting questions

        if (dto.getQuestions() != null && !dto.getQuestions().isEmpty()) {
            saveQuestions(dto.getQuestions(), saved);
        }
        return toDTO(saved, null);
    }

    // ─── UPDATE QUIZ ────────────────────────────────────────────────────────────
    public QuizDTO updateQuiz(Long id, QuizDTO dto) {
        Quiz quiz = quizRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Quiz not found: " + id));

        quiz.setTitle(dto.getTitle());
        quiz.setDescription(dto.getDescription());
        if (dto.getTimeLimitMinutes() != null) quiz.setTimeLimitMinutes(dto.getTimeLimitMinutes());
        if (dto.getPassingScore()     != null) quiz.setPassingScore(dto.getPassingScore());
        if (dto.getMaxAttempts()      != null) quiz.setMaxAttempts(dto.getMaxAttempts());
        if (dto.getDifficultyLevel()  != null)
            quiz.setDifficultyLevel(Quiz.DifficultyLevel.valueOf(dto.getDifficultyLevel()));
        if (dto.getIsPublished() != null) quiz.setIsPublished(dto.getIsPublished());
        if (dto.getCourseId()    != null)
            quiz.setCourse(courseRepo.findById(dto.getCourseId()).orElse(null));

        quiz = quizRepo.save(quiz);
        quizRepo.flush();

        // Replace all questions if provided
        if (dto.getQuestions() != null) {
            // Delete existing questions using JPQL (avoids EntityManager issue)
            questionRepo.deleteAllByQuizId(id);
            questionRepo.flush();
            saveQuestions(dto.getQuestions(), quiz);
        }

        return toDTO(quiz, null);
    }

    // ─── SAVE QUESTIONS ─────────────────────────────────────────────────────────
    private void saveQuestions(List<QuestionDTO> questions, Quiz quiz) {
        for (int i = 0; i < questions.size(); i++) {
            QuestionDTO qDto = questions.get(i);
            Question q = new Question();
            q.setQuiz(quiz);
            q.setQuestionText(qDto.getQuestionText());
            q.setQuestionType(qDto.getQuestionType() != null
                    ? Question.QuestionType.valueOf(qDto.getQuestionType())
                    : Question.QuestionType.MCQ);
            q.setOptionA(qDto.getOptionA());
            q.setOptionB(qDto.getOptionB());
            q.setOptionC(qDto.getOptionC());
            q.setOptionD(qDto.getOptionD());
            q.setCorrectAnswer(qDto.getCorrectAnswer());
            q.setExplanation(qDto.getExplanation());
            q.setMarks(qDto.getMarks() != null ? qDto.getMarks() : 1);
            q.setOrderIndex(i);
            questionRepo.save(q);
        }
    }

    // ─── GET INSTRUCTOR QUIZZES ─────────────────────────────────────────────────
    @Transactional(readOnly = true)
    public List<QuizDTO> getInstructorQuizzes(Long instructorId) {
        return quizRepo.findByInstructorId(instructorId).stream()
                .map(q -> toDTO(q, null))
                .collect(Collectors.toList());
    }

    // ─── GET STUDENT ASSIGNED QUIZZES ───────────────────────────────────────────
    @Transactional(readOnly = true)
    public List<QuizDTO> getStudentAssignedQuizzes(Long studentId) {
        return assignmentRepo.findByStudentId(studentId).stream()
                .map(a -> toDTO(a.getQuiz(), studentId))
                .collect(Collectors.toList());
    }

    // ─── ASSIGN QUIZ TO STUDENTS ────────────────────────────────────────────────
    public void assignQuizToStudents(Long quizId, List<Long> studentIds) {
        Quiz quiz = quizRepo.findById(quizId).orElseThrow();
        quiz.setIsPublished(true);
        quizRepo.save(quiz);

        for (Long studentId : studentIds) {
            if (!assignmentRepo.existsByQuizIdAndStudentId(quizId, studentId)) {
                QuizAssignment assignment = new QuizAssignment();
                assignment.setQuiz(quiz);
                assignment.setStudent(userRepo.findById(studentId).orElseThrow());
                assignmentRepo.save(assignment);

                Notification notification = new Notification();
                notification.setUser(userRepo.findById(studentId).orElseThrow());
                notification.setTitle("New Quiz Assigned");
                notification.setMessage("You have been assigned a new quiz: " + quiz.getTitle());
                notification.setType(Notification.NotificationType.INFO);
                notificationRepo.save(notification);
            }
        }
    }

    // ─── START ATTEMPT ──────────────────────────────────────────────────────────
    public QuizAttemptDTO startAttempt(Long quizId, Long studentId) {
        Quiz quiz = quizRepo.findById(quizId).orElseThrow();
        int attemptCount = attemptRepo.countByStudentIdAndQuizId(studentId, quizId);
        if (attemptCount >= quiz.getMaxAttempts())
            throw new RuntimeException("Maximum attempts reached");

        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuiz(quiz);
        attempt.setStudent(userRepo.findById(studentId).orElseThrow());
        attempt.setAttemptNumber(attemptCount + 1);
        attempt.setStatus(QuizAttempt.Status.IN_PROGRESS);
        return toAttemptDTO(attemptRepo.save(attempt));
    }

    // ─── SUBMIT ATTEMPT ─────────────────────────────────────────────────────────
    public QuizAttemptDTO submitAttempt(Long attemptId, Map<Long, String> answers) {
        QuizAttempt attempt = attemptRepo.findById(attemptId).orElseThrow();
        Quiz quiz = attempt.getQuiz();
        List<Question> questions = questionRepo.findByQuizIdOrderByOrderIndex(quiz.getId());

        int totalMarks = 0, obtainedMarks = 0;
        for (Question q : questions) {
            totalMarks += q.getMarks();
            String selected = answers.get(q.getId());
            boolean correct = selected != null && selected.equalsIgnoreCase(q.getCorrectAnswer());

            QuizAnswer answer = new QuizAnswer();
            answer.setAttempt(attempt);
            answer.setQuestion(q);
            answer.setSelectedAnswer(selected);
            answer.setIsCorrect(correct);
            answer.setMarksObtained(correct ? q.getMarks() : 0);
            answerRepo.save(answer);

            if (correct) obtainedMarks += q.getMarks();
        }

        BigDecimal percentage = totalMarks > 0
                ? BigDecimal.valueOf(obtainedMarks * 100.0 / totalMarks).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        attempt.setTotalMarks(totalMarks);
        attempt.setObtainedMarks(obtainedMarks);
        attempt.setPercentage(percentage);
        attempt.setPassed(percentage.intValue() >= quiz.getPassingScore());
        attempt.setStatus(QuizAttempt.Status.SUBMITTED);
        attempt.setSubmittedAt(LocalDateTime.now());
        return toAttemptDTO(attemptRepo.save(attempt));
    }

    // ─── GET ATTEMPT RESULT ─────────────────────────────────────────────────────
    @Transactional(readOnly = true)
    public QuizAttemptDTO getAttemptResult(Long attemptId) {
        QuizAttempt attempt = attemptRepo.findById(attemptId).orElseThrow();
        QuizAttemptDTO dto = toAttemptDTO(attempt);

        List<AnswerResultDTO> results = answerRepo.findByAttemptId(attemptId).stream()
                .map(a -> {
                    AnswerResultDTO r = new AnswerResultDTO();
                    r.setQuestionId(a.getQuestion().getId());
                    r.setQuestionText(a.getQuestion().getQuestionText());
                    r.setSelectedAnswer(a.getSelectedAnswer());
                    r.setCorrectAnswer(a.getQuestion().getCorrectAnswer());
                    r.setIsCorrect(a.getIsCorrect());
                    r.setMarksObtained(a.getMarksObtained());
                    r.setExplanation(a.getQuestion().getExplanation());
                    return r;
                }).collect(Collectors.toList());

        dto.setAnswers(results);
        return dto;
    }

    // ─── GET QUIZ BY ID ─────────────────────────────────────────────────────────
    @Transactional(readOnly = true)
    public QuizDTO getQuizById(Long id, Long studentId) {
        return toDTO(quizRepo.findById(id).orElseThrow(), studentId);
    }

    // ─── DELETE QUIZ ────────────────────────────────────────────────────────────
    public void deleteQuiz(Long id) {
        questionRepo.deleteAllByQuizId(id);
        questionRepo.flush();
        quizRepo.deleteById(id);
    }

    // ─── MAPPERS ────────────────────────────────────────────────────────────────
    private QuizDTO toDTO(Quiz q, Long studentId) {
        QuizDTO dto = new QuizDTO();
        dto.setId(q.getId());
        dto.setTitle(q.getTitle());
        dto.setDescription(q.getDescription());
        if (q.getCourse() != null) {
            dto.setCourseId(q.getCourse().getId());
            dto.setCourseName(q.getCourse().getTitle());
        }
        dto.setInstructorId(q.getInstructor().getId());
        dto.setTimeLimitMinutes(q.getTimeLimitMinutes());
        dto.setPassingScore(q.getPassingScore());
        dto.setMaxAttempts(q.getMaxAttempts());
        dto.setDifficultyLevel(q.getDifficultyLevel() != null ? q.getDifficultyLevel().name() : null);
        dto.setIsPublished(q.getIsPublished());
        dto.setAiGenerated(q.getAiGenerated());

        List<Question> questions = questionRepo.findByQuizIdOrderByOrderIndex(q.getId());
        dto.setQuestions(questions.stream().map(this::toQuestionDTO).collect(Collectors.toList()));

        if (studentId != null) {
            int attempts = attemptRepo.countByStudentIdAndQuizId(studentId, q.getId());
            dto.setAttemptCount(attempts);
            dto.setCanAttempt(attempts < q.getMaxAttempts());
        }
        return dto;
    }

    private QuestionDTO toQuestionDTO(Question q) {
        QuestionDTO dto = new QuestionDTO();
        dto.setId(q.getId());
        dto.setQuizId(q.getQuiz().getId());
        dto.setQuestionText(q.getQuestionText());
        dto.setQuestionType(q.getQuestionType() != null ? q.getQuestionType().name() : "MCQ");
        dto.setOptionA(q.getOptionA());
        dto.setOptionB(q.getOptionB());
        dto.setOptionC(q.getOptionC());
        dto.setOptionD(q.getOptionD());
        dto.setCorrectAnswer(q.getCorrectAnswer());
        dto.setExplanation(q.getExplanation());
        dto.setMarks(q.getMarks());
        dto.setOrderIndex(q.getOrderIndex());
        return dto;
    }

    private QuizAttemptDTO toAttemptDTO(QuizAttempt a) {
        QuizAttemptDTO dto = new QuizAttemptDTO();
        dto.setId(a.getId());
        dto.setQuizId(a.getQuiz().getId());
        dto.setQuizTitle(a.getQuiz().getTitle());
        dto.setStudentId(a.getStudent().getId());
        dto.setAttemptNumber(a.getAttemptNumber());
        dto.setScore(a.getScore());
        dto.setTotalMarks(a.getTotalMarks());
        dto.setObtainedMarks(a.getObtainedMarks());
        dto.setPercentage(a.getPercentage());
        dto.setPassed(a.getPassed());
        dto.setTimeTakenMinutes(a.getTimeTakenMinutes());
        dto.setStartedAt(a.getStartedAt());
        dto.setSubmittedAt(a.getSubmittedAt());
        dto.setStatus(a.getStatus() != null ? a.getStatus().name() : null);
        return dto;
    }
}
