import { queryOptions } from "@tanstack/react-query";
import { practiceWritingApi } from "../api/practiceWritingApi";

export const practiceAttemptKeys = {
    all: ["practice-attempts"] as const,
    list: (questionId: string) => [...practiceAttemptKeys.all, "list", questionId] as const,
    detail: (attemptId: string) => [...practiceAttemptKeys.all, "detail", attemptId] as const,
}

export const practiceAttemptQueries = {
    list: (questionId: string) =>
        queryOptions({
            queryKey: practiceAttemptKeys.list(questionId),
            queryFn: () => practiceWritingApi.listAttempts(questionId),
        }),

    detail: (attemptId: string) =>
        queryOptions({
            queryKey: practiceAttemptKeys.detail(attemptId),
            queryFn: () => practiceWritingApi.getAttempt(attemptId),
        }),
}