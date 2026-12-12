import { CreatePracticeAttemptRequest, GradePracticeAttemptRequest, SaveWritingAttemptRequest, WritingAttempt, WritingAttemptSummary } from "@/types/writing-attempt-type";
import { http } from "./http";

export const practiceWritingAttemptApi = {
    create: (questionId: string, data: CreatePracticeAttemptRequest) =>
        http.post<WritingAttempt>(`/api/practices/writing-questions/${questionId}/attempts`, data),

    list: (questionId: string) =>
        http.get<WritingAttemptSummary[]>(`/api/practices/writing-questions/${questionId}/attempts`),

    get: (attemptId: string) =>
        http.get<WritingAttempt>(`/api/practices/writing-attempts/${attemptId}`),

    update: (attemptId: string, data: SaveWritingAttemptRequest) =>
        http.patch<WritingAttempt>(`/api/practices/writing-attempts/${attemptId}`, data),

    submit: (attemptId: string, data: SaveWritingAttemptRequest) =>
        http.post<WritingAttempt>(`/api/practices/writing-attempts/${attemptId}/submit`, data),

    grade: (attemptId: string, data: GradePracticeAttemptRequest) =>
        http.post<WritingAttempt>(`/api/practices/writing-attempts/${attemptId}/grade`, data),
}