import { queryOptions } from "@tanstack/react-query";
import { assignmentWritingAttemptApi } from "../api/assignmentWritingAttemptApi";

export const assignmentWritingAttemptKeys = {
    all: ["assignment-writing-attempts"] as const,
    me: (courseId: string, assignmentId: string) =>
        [...assignmentWritingAttemptKeys.all, "me", courseId, assignmentId] as const,
    detail: (courseId: string, assignmentId: string, attemptId: string) =>
        [...assignmentWritingAttemptKeys.all, "detail", courseId, assignmentId, attemptId] as const,
    members: (courseId: string, assignmentId: string) =>
        [...assignmentWritingAttemptKeys.all, "members", courseId, assignmentId] as const,
}

export const assignmentWritingAttemptQueries = {
    me: (courseId: string, assignmentId: string) =>
        queryOptions({
            queryKey: assignmentWritingAttemptKeys.me(courseId, assignmentId),
            queryFn: () => assignmentWritingAttemptApi.getMe(courseId, assignmentId),
        }),

    detail: (courseId: string, assignmentId: string, attemptId: string) =>
        queryOptions({
            queryKey: assignmentWritingAttemptKeys.detail(courseId, assignmentId, attemptId),
            queryFn: () => assignmentWritingAttemptApi.get(courseId, assignmentId, attemptId),
        }),

    members: (courseId: string, assignmentId: string) =>
        queryOptions({
            queryKey: assignmentWritingAttemptKeys.members(courseId, assignmentId),
            queryFn: () => assignmentWritingAttemptApi.members(courseId, assignmentId),
        }),
}