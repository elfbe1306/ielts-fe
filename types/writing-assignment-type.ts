import { WritingQuestion } from "./writing-question-type";

export type CreateWritingAssignmentRequest = {
    writingQuestionId: string;
    dueDate: string;
    dueTime: string;
    allowAi: boolean;
    allowLateSubmission: boolean;
    description?: string;
}

export type UpdateWritingAssignmentRequest = {
    dueDate?: string;
    dueTime?: string;
    description?: string | null;
    allowAi?: boolean;
    allowLateSubmission?: boolean;
};

export type WritingAssignment = {
    id: string;
    writingQuestion: WritingQuestion;
    dueDate: string;
    dueTime: string;
    description: string | null;
    allowAi: boolean;
    allowLateSubmission: boolean;
    createdAt: string;
}