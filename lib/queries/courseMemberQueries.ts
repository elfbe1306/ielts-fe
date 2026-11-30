import { queryOptions } from "@tanstack/react-query";
import { courseMemberApi } from "../api/courseMemberApi";

export const courseMemberKeys = {
    all: ["course-members"] as const,
    list: (courseId: string) => [...courseMemberKeys.all, courseId] as const,
}

export const courseMemberQueries = {
    list: (courseId: string) =>
        queryOptions({
            queryKey: courseMemberKeys.list(courseId),
            queryFn: () => courseMemberApi.list(courseId),
        }),
}

export const myMembershipKeys = {
    all: ["course-membership"] as const,
    detail: (courseId: string) => [...myMembershipKeys.all, courseId] as const,
}

export const myMembershipQueries = {
    detail: (courseId: string) =>
        queryOptions({
            queryKey: myMembershipKeys.detail(courseId),
            queryFn: () => courseMemberApi.getMyMembership(courseId),
            staleTime: 5 * 60 * 1000,
        }),
}