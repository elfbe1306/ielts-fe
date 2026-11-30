import { queryOptions } from "@tanstack/react-query";
import { writingAssignmentApi } from "../api/writingAssignmentApi";

export const writingAssignmentKeys = {
    all: ["writing-assignments"] as const,
    detail: (courseId: string, assignmentId: string) =>
        [...writingAssignmentKeys.all, courseId, assignmentId] as const,
}

export const writingAssignmentQueries = {
    detail: (courseId: string, assignmentId: string) =>
        queryOptions({
            queryKey: writingAssignmentKeys.detail(courseId, assignmentId),
            queryFn: () => writingAssignmentApi.get(courseId, assignmentId),
        }),
}