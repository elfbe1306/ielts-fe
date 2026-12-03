import { SaveWritingAttemptRequest, WritingAttempt } from "@/types/writing-attempt-type";
import { http } from "./http";

export const practiceWritingApi = {
    getDraft: (questionId: string) =>
        http.get<WritingAttempt | null>(`/api/practices/writing-questions/${questionId}/draft`),

    saveDraft: (questionId: string, data: SaveWritingAttemptRequest) =>
        http.patch<WritingAttempt>(`/api/practices/writing-questions/${questionId}/draft`, data),
}