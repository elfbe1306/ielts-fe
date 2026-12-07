// ===== UI Types =====

export type SaveStatus = "saving" | "saved" | "error";

// ===== Types ======

export type WritingAttemptStatus = "DRAFT" | "SUBMITTED" | "GRADING" | "GRADED";

export type WritingAttemptMode = "PRACTICE" | "MOCK_TEST";

export type CriterionGrade = {
    score: number;
    feedback: string | null;
};

export type WritingGrade = {
    taskResponse: CriterionGrade;
    coherenceCohesion: CriterionGrade;
    lexicalResource: CriterionGrade;
    grammaticalRange: CriterionGrade;
    overall: number;
    generalFeedback: string | null;
};

export type WritingAttempt = {
    id: string;
    writingQuestionId: string;
    mode: WritingAttemptMode | null;
    status: WritingAttemptStatus;
    originalContent: string | null;
    gradedContent: string | null;
    grade: WritingGrade | null;
    createdAt: string;
    updatedAt: string;
    submittedAt: string | null;
    gradedAt: string | null;
};

export type WritingAttemptSummary = Omit<WritingAttempt, "originalContent" | "gradedContent">;

export type CreatePracticeAttemptRequest = {
    mode: WritingAttemptMode;
};

export type SaveWritingAttemptRequest = {
    content: string;
};

export type GradePracticeAttemptRequest = {
    grade: WritingGrade;
    gradedContent: string;
};