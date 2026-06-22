package com.skillforge.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillforge.dto.AiQuizRequest;
import com.skillforge.dto.QuestionDTO;
import com.skillforge.dto.QuizDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OpenAiService {

    @Value("${openai.api.key:}")
    private String apiKey;

    @Value("${openai.api.url:https://api.openai.com/v1/chat/completions}")
    private String apiUrl;

    @Value("${openai.model:gpt-3.5-turbo}")
    private String model;

    private final QuizService quizService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public QuizDTO generateQuiz(AiQuizRequest req, Long instructorId) throws Exception {
        List<QuestionDTO> questions;

        // Check if OpenAI API key is configured
        if (apiKey == null || apiKey.trim().isEmpty() || apiKey.equals("your_openai_api_key_here")) {
            // Use smart fallback questions based on topic
            questions = generateSmartFallback(req.getTopic(), req.getDifficulty(), req.getQuestionCount());
        } else {
            try {
                String response = callOpenAI(req);
                questions = parseQuestions(response, req.getQuestionCount());
                if (questions.isEmpty()) {
                    questions = generateSmartFallback(req.getTopic(), req.getDifficulty(), req.getQuestionCount());
                }
            } catch (Exception e) {
                // Fallback if OpenAI call fails
                questions = generateSmartFallback(req.getTopic(), req.getDifficulty(), req.getQuestionCount());
            }
        }

        QuizDTO quizDTO = new QuizDTO();
        quizDTO.setTitle(req.getQuizTitle() != null && !req.getQuizTitle().isEmpty()
                ? req.getQuizTitle()
                : "Quiz: " + req.getTopic());
        quizDTO.setDescription("Quiz on the topic: " + req.getTopic());
        quizDTO.setCourseId(req.getCourseId());
        quizDTO.setModuleId(req.getModuleId());
        quizDTO.setTimeLimitMinutes(req.getTimeLimitMinutes() != null ? req.getTimeLimitMinutes() : 30);
        quizDTO.setPassingScore(req.getPassingScore() != null ? req.getPassingScore() : 60);
        quizDTO.setMaxAttempts(3);
        quizDTO.setDifficultyLevel(req.getDifficulty() != null ? req.getDifficulty().toUpperCase() : "MEDIUM");
        quizDTO.setIsPublished(false);
        quizDTO.setAiGenerated(true);
        quizDTO.setQuestions(questions);

        return quizService.createQuiz(quizDTO, instructorId);
    }

    private String callOpenAI(AiQuizRequest req) throws Exception {
        String prompt = String.format(
                "Generate %d multiple choice questions about '%s' at %s difficulty level. " +
                        "Return ONLY a valid JSON array with no extra text, no markdown, no code blocks. " +
                        "Each object must have exactly these fields: " +
                        "questionText, optionA, optionB, optionC, optionD, correctAnswer (must be exactly A, B, C, or D), explanation. " +
                        "Example: [{\"questionText\":\"What is X?\",\"optionA\":\"A\",\"optionB\":\"B\",\"optionC\":\"C\",\"optionD\":\"D\",\"correctAnswer\":\"A\",\"explanation\":\"Because...\"}]",
                req.getQuestionCount(), req.getTopic(), req.getDifficulty()
        );

        // Build JSON body manually to avoid escaping issues
        String requestBody = "{"
                + "\"model\":\"" + model + "\","
                + "\"max_tokens\":3000,"
                + "\"temperature\":0.7,"
                + "\"messages\":[{\"role\":\"user\",\"content\":"
                + objectMapper.writeValueAsString(prompt)
                + "}]}";

        URL url = new URL(apiUrl);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("POST");
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setRequestProperty("Authorization", "Bearer " + apiKey);
        conn.setDoOutput(true);
        conn.setConnectTimeout(30000);
        conn.setReadTimeout(60000);

        try (OutputStream os = conn.getOutputStream()) {
            os.write(requestBody.getBytes(StandardCharsets.UTF_8));
        }

        int responseCode = conn.getResponseCode();

        // Read response (or error)
        BufferedReader reader;
        if (responseCode == 200) {
            reader = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8));
        } else {
            reader = new BufferedReader(new InputStreamReader(conn.getErrorStream(), StandardCharsets.UTF_8));
            StringBuilder errBody = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) errBody.append(line);
            throw new RuntimeException("OpenAI API error " + responseCode + ": " + errBody);
        }

        StringBuilder responseBody = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) responseBody.append(line);
        reader.close();

        JsonNode root = objectMapper.readTree(responseBody.toString());
        return root.path("choices").get(0).path("message").path("content").asText();
    }

    private List<QuestionDTO> parseQuestions(String content, int count) {
        List<QuestionDTO> questions = new ArrayList<>();
        try {
            // Strip markdown code blocks if present
            String json = content.trim();
            if (json.startsWith("```")) {
                json = json.replaceAll("```json", "").replaceAll("```", "").trim();
            }
            // Extract JSON array
            int start = json.indexOf('[');
            int end   = json.lastIndexOf(']') + 1;
            if (start >= 0 && end > start) {
                json = json.substring(start, end);
            }

            JsonNode arr = objectMapper.readTree(json);
            for (int i = 0; i < Math.min(arr.size(), count); i++) {
                JsonNode n = arr.get(i);
                QuestionDTO q = new QuestionDTO();
                q.setQuestionText(n.path("questionText").asText("Question " + (i + 1)));
                q.setOptionA(n.path("optionA").asText("Option A"));
                q.setOptionB(n.path("optionB").asText("Option B"));
                q.setOptionC(n.path("optionC").asText("Option C"));
                q.setOptionD(n.path("optionD").asText("Option D"));

                String correct = n.path("correctAnswer").asText("A").trim().toUpperCase();
                // Ensure it's A/B/C/D only
                if (!correct.matches("[ABCD]")) correct = "A";
                q.setCorrectAnswer(correct);
                q.setExplanation(n.path("explanation").asText(""));
                q.setQuestionType("MCQ");
                q.setMarks(1);
                q.setOrderIndex(i);
                questions.add(q);
            }
        } catch (Exception e) {
            // Return empty — caller will use fallback
        }
        return questions;
    }

    /**
     * Smart fallback: generates realistic sample questions based on topic.
     * Used when OpenAI key is not configured or call fails.
     * Instructor can edit these after creation.
     */
    private List<QuestionDTO> generateSmartFallback(String topic, String difficulty, int count) {
        List<QuestionDTO> questions = new ArrayList<>();
        String t = topic != null ? topic : "General Knowledge";
        String d = difficulty != null ? difficulty.toUpperCase() : "MEDIUM";

        // Generate varied sample questions
        String[][] templates = {
                {
                        "What is the primary purpose of " + t + "?",
                        "To process and manage data efficiently",
                        "To create visual interfaces only",
                        "To handle network communications only",
                        "To manage hardware resources only",
                        "A",
                        "The primary purpose of " + t + " is to process and manage data efficiently."
                },
                {
                        "Which of the following best describes a key feature of " + t + "?",
                        "Modularity and reusability",
                        "Single-purpose design",
                        "Hardware dependency",
                        "Manual memory management",
                        "A",
                        "Modularity and reusability are key features that make " + t + " effective."
                },
                {
                        "What is a common use case for " + t + "?",
                        "Building scalable applications",
                        "Only for small scripts",
                        "Exclusively for database operations",
                        "Only for frontend development",
                        "A",
                        t + " is commonly used for building scalable applications."
                },
                {
                        "Which concept is most important when working with " + t + "?",
                        "Understanding the core principles",
                        "Memorizing syntax only",
                        "Ignoring best practices",
                        "Avoiding documentation",
                        "A",
                        "Understanding core principles is essential when working with " + t + "."
                },
                {
                        "What does " + t + " help developers achieve?",
                        "Faster and more reliable software development",
                        "Slower but more complex code",
                        "Only aesthetic improvements",
                        "Increased hardware costs",
                        "A",
                        t + " helps developers achieve faster and more reliable software development."
                },
                {
                        "In " + t + ", what is considered a best practice?",
                        "Writing clean, readable, and maintainable code",
                        "Writing as much code as possible",
                        "Avoiding comments in code",
                        "Using deprecated features",
                        "A",
                        "Writing clean, readable, and maintainable code is always a best practice."
                },
                {
                        "Which statement about " + t + " is TRUE?",
                        "It has a well-defined set of principles and patterns",
                        "It has no established standards",
                        "It can only be used by experts",
                        "It does not support modern development practices",
                        "A",
                        t + " has a well-defined set of principles and patterns that guide development."
                },
                {
                        "How does " + t + " improve software quality?",
                        "By enforcing structure and reducing errors",
                        "By making code harder to read",
                        "By increasing development time",
                        "By limiting functionality",
                        "A",
                        t + " improves software quality by enforcing structure and reducing errors."
                },
                {
                        "What is a disadvantage of NOT using " + t + " properly?",
                        "Poor maintainability and technical debt",
                        "Faster development cycles",
                        "Better performance",
                        "Easier debugging",
                        "A",
                        "Not using " + t + " properly leads to poor maintainability and technical debt."
                },
                {
                        "Which of the following is an advantage of learning " + t + "?",
                        "Increased job opportunities and problem-solving skills",
                        "Limited career options",
                        "Reduced productivity",
                        "Less understanding of technology",
                        "A",
                        "Learning " + t + " increases job opportunities and improves problem-solving skills."
                },
                {
                        "What skill is essential for mastering " + t + "?",
                        "Consistent practice and hands-on projects",
                        "Reading theory only",
                        "Avoiding real-world applications",
                        "Memorizing documentation",
                        "A",
                        "Consistent practice through hands-on projects is essential for mastering " + t + "."
                },
                {
                        "Which approach is recommended when debugging " + t + " issues?",
                        "Systematic elimination of possible causes",
                        "Randomly changing code",
                        "Rewriting everything from scratch",
                        "Ignoring error messages",
                        "A",
                        "Systematic elimination of possible causes is the recommended debugging approach."
                },
                {
                        "How should documentation be treated in " + t + " projects?",
                        "As an essential part of the development process",
                        "As optional and unimportant",
                        "As something to add only at the end",
                        "As a waste of time",
                        "A",
                        "Documentation is an essential part of any " + t + " development process."
                },
                {
                        "What is the relationship between " + t + " and software architecture?",
                        "It directly influences how systems are designed",
                        "It has no impact on architecture",
                        "It only affects the UI layer",
                        "It is only relevant for small projects",
                        "A",
                        t + " directly influences how software systems are designed and structured."
                },
                {
                        "Which of the following correctly describes the learning curve for " + t + "?",
                        "It requires dedication but offers significant rewards",
                        "It is immediately mastered without effort",
                        "It never becomes easier with practice",
                        "It is only for advanced programmers",
                        "A",
                        t + " requires dedication to learn but offers significant professional rewards."
                },
                {
                        "What role does testing play in " + t + " development?",
                        "It ensures reliability and prevents regressions",
                        "It is optional for small projects",
                        "It slows down development with no benefit",
                        "It is only needed after deployment",
                        "A",
                        "Testing ensures reliability and prevents regressions in " + t + " development."
                },
                {
                        "How does version control relate to " + t + " projects?",
                        "It is critical for tracking changes and collaboration",
                        "It is unnecessary for solo projects",
                        "It only matters for large teams",
                        "It automatically fixes bugs",
                        "A",
                        "Version control is critical for tracking changes and enabling collaboration in " + t + " projects."
                },
                {
                        "What is the significance of performance optimization in " + t + "?",
                        "It ensures the system runs efficiently under load",
                        "It is only relevant for games",
                        "It reduces code readability unnecessarily",
                        "It is only done after launch",
                        "A",
                        "Performance optimization ensures " + t + " systems run efficiently under various load conditions."
                },
                {
                        "Which principle should guide decision-making in " + t + "?",
                        "Keep it simple and solve the actual problem",
                        "Always use the most complex solution",
                        "Avoid using established patterns",
                        "Prioritize speed over correctness",
                        "A",
                        "The principle of keeping it simple while solving the actual problem should guide " + t + " decisions."
                },
                {
                        "What is the importance of community and resources for " + t + "?",
                        "They accelerate learning and provide solutions to common problems",
                        "They are irrelevant to professional development",
                        "They only help beginners, not experts",
                        "They replace the need for formal education",
                        "A",
                        "Community resources accelerate learning and provide solutions to common " + t + " problems."
                }
        };

        int total = Math.min(count, templates.length);
        for (int i = 0; i < total; i++) {
            String[] tmpl = templates[i % templates.length];
            QuestionDTO q = new QuestionDTO();
            q.setQuestionText(tmpl[0]);
            q.setOptionA(tmpl[1]);
            q.setOptionB(tmpl[2]);
            q.setOptionC(tmpl[3]);
            q.setOptionD(tmpl[4]);
            q.setCorrectAnswer(tmpl[5]);
            q.setExplanation(tmpl[6]);
            q.setQuestionType("MCQ");
            q.setMarks(1);
            q.setOrderIndex(i);
            questions.add(q);
        }

        return questions;
    }
}
