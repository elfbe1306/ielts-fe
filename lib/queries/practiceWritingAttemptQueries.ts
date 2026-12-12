import { queryOptions } from "@tanstack/react-query";
import { practiceWritingAttemptApi } from "../api/practiceWritingAttemptApi";

export const practiceWritingAttemptKeys = {
    all: ["practice-writing-attempts"] as const,
    list: (questionId: string) => [...practiceWritingAttemptKeys.all, "list", questionId] as const,
    detail: (attemptId: string) => [...practiceWritingAttemptKeys.all, "detail", attemptId] as const,
}

export const practiceWritingAttemptQueries = {
    list: (questionId: string) =>
        queryOptions({
            queryKey: practiceWritingAttemptKeys.list(questionId),
            queryFn: () => practiceWritingAttemptApi.list(questionId),
        }),

    detail: (attemptId: string) =>
        queryOptions({
            queryKey: practiceWritingAttemptKeys.detail(attemptId),
            queryFn: () => practiceWritingAttemptApi.get(attemptId),
        }),
}