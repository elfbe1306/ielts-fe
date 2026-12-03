// ===== UI Types =====

export type SaveStatus = "saving" | "saved" | "error";


// ===== Types ======

export type WritingAttemptStatus = "DRAFT" | "SUBMITTED" | "GRADING" | "GRADED";

export type WritingAttempt = {
    id: string;
    writingQuestionId: string;
    status: WritingAttemptStatus;
    content: string | null;
    createdAt: string;
    updatedAt: string;
    submittedAt: string | null;
};

export type SaveWritingAttemptRequest = {
    content: string;
};