import { CreatePracticeAttemptRequest, SaveWritingAttemptRequest, WritingAttempt, WritingAttemptSummary } from "@/types/writing-attempt-type";
import { http } from "./http";

export const practiceWritingApi = {
    createAttempt: (questionId: string, data: CreatePracticeAttemptRequest) =>
        http.post<WritingAttempt>(`/api/practices/writing-questions/${questionId}/attempts`, data),

    listAttempts: (questionId: string) =>
        http.get<WritingAttemptSummary[]>(`/api/practices/writing-questions/${questionId}/attempts`),

    getAttempt: (attemptId: string) =>
        http.get<WritingAttempt>(`/api/practices/writing-attempts/${attemptId}`),

    updateAttempt: (attemptId: string, data: SaveWritingAttemptRequest) =>
        http.patch<WritingAttempt>(`/api/practices/writing-attempts/${attemptId}`, data),
}