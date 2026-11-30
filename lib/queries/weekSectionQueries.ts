import { queryOptions } from "@tanstack/react-query";
import { weekSectionApi } from "../api/weekSectionApi";

export const weekSectionKeys = {
    all: ["week-sections"] as const,
    list: (courseId: string) => [...weekSectionKeys.all, courseId] as const,
}

export const weekSectionQueries = {
    list: (courseId: string) =>
        queryOptions({
            queryKey: weekSectionKeys.list(courseId),
            queryFn: () => weekSectionApi.list(courseId),
        }),
}