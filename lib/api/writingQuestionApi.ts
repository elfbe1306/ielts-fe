import { CreateWritingQuestionRequest, UpdateWritingQuestionRequest, WritingQuestion, WritingQuestionListParams, WritingQuestionListResponse } from "@/types/writing-question-type";
import { http } from "./http";

function buildQuery(params: WritingQuestionListParams): string {
    const searchParams = new URLSearchParams({
        page: String(params.page),
        size: String(params.size),
    });

    params.questionTypes?.forEach((type) => searchParams.append("questionTypes", type));

    return searchParams.toString();
}

export const writingQuestionApi = {
    create: (payload: CreateWritingQuestionRequest) => {
        const formData = new FormData();

        formData.append("title", payload.title);
        formData.append("prompt", payload.prompt);
        formData.append("taskType", payload.taskType);
        formData.append("questionType", payload.questionType);

        if (payload.image) formData.append("image", payload.image);

        return http.post<WritingQuestion>("/api/writing-questions", formData);
    },

    list: (params: WritingQuestionListParams) => http.get<WritingQuestionListResponse>(`/api/writing-questions?${buildQuery(params)}`),

    get: (id: string) => http.get<WritingQuestion>(`/api/writing-questions/${id}`),

    update: (id: string, payload: UpdateWritingQuestionRequest) => {
        const formData = new FormData();
        if (payload.title !== undefined) formData.append("title", payload.title);
        if (payload.prompt !== undefined) formData.append("prompt", payload.prompt);
        if (payload.taskType !== undefined) formData.append("taskType", payload.taskType);
        if (payload.questionType !== undefined) formData.append("questionType", payload.questionType);
        if (payload.image) formData.append("image", payload.image);
        if (payload.removeImage) formData.append("removeImage", "true");

        return http.patch<WritingQuestion>(`/api/writing-questions/${id}`, formData)
    },

    delete: (id: string) => http.delete<void>(`/api/writing-questions/${id}`)
}