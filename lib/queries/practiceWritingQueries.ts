import { queryOptions } from "@tanstack/react-query";
import { practiceWritingApi } from "../api/practiceWritingApi";

export const practiceDraftKeys = {
    all: ["practice-drafts"] as const,
    detail: (questionId: string) => [...practiceDraftKeys.all, questionId] as const,
}

export const practiceDraftQueries = {
    detail: (questionId: string) =>
        queryOptions({
            queryKey: practiceDraftKeys.detail(questionId),
            queryFn: () => practiceWritingApi.getDraft(questionId),
        }),
}