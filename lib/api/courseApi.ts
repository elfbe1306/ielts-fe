import { Course, CourseListParams, CourseListResponse, CreateCourseRequest, StudentCourse, StudentCourseListResponse, UpdateCourseRequest } from "@/types/course-type";
import { http } from "./http";

function buildQuery(params: CourseListParams): string {
    const searchParams = new URLSearchParams({
        page: String(params.page),
        size: String(params.size),
    });

    if (params.filter !== "ALL") {
        searchParams.set("status", params.filter);
    }

    return searchParams.toString();
}

export const courseApi = {
    // ===== Teacher =====

    create: (data: CreateCourseRequest) => http.post<Course>("/api/courses", data),

    list: (params: CourseListParams) => http.get<CourseListResponse>(`/api/courses?${buildQuery(params)}`),

    get: (courseId: string) => http.get<Course>(`/api/courses/${courseId}`),

    update: (courseId: string, data: UpdateCourseRequest) => http.patch<Course>(`/api/courses/${courseId}`, data),

    delete: (courseId: string) => http.delete<void>(`/api/courses/${courseId}`),

    // ===== Student =====

    listEnrolled: (params: CourseListParams) => http.get<StudentCourseListResponse>(`/api/courses/enrolled?${buildQuery(params)}`),

    getEnrolled: (courseId: string) => http.get<StudentCourse>(`/api/courses/enrolled/${courseId}`),
}