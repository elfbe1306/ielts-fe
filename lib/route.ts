export const ROUTES = {
    landing: "/",
    signIn: "/sign-in",

    dashboard: "/dashboard",

    practices: {
        root: "/practices",
        listening: "/practices/listening",
        reading: "/practices/reading",
        writing: "/practices/writing",
        writingQuestion: (questionId: string) => `/practices/writing/${questionId}`,
        writingAttempt: (questionId: string, attemptId: string) => `/practices/writing/${questionId}/attempts/${attemptId}`,
        speaking: "/practices/speaking",
    },

    courses: "/courses",
    courseDetail: (courseId: string) => `/courses/${courseId}`,
    writingAssignment: (courseId: string, assignmentId: string) => `/courses/${courseId}/writing-assignments/${assignmentId}`,
    writingAssignmentAttempt: (courseId: string, assignmentId: string, attemptId: string) =>`/courses/${courseId}/writing-assignments/${assignmentId}/attempts/${attemptId}`,

    students: "/students",

    questionBank: {
        root: "/question-bank",
        listening: "/question-bank/listening",
        reading: "/question-bank/reading",
        writing: "/question-bank/writing",
        speaking: "/question-bank/speaking",
    },

    users: "/users",
} as const;

export const PUBLIC_PATHS: readonly string[] = [ROUTES.landing, ROUTES.signIn];