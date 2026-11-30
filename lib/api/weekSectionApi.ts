import { CreateWeekSectionRequest, UpdateWeekSectionRequest, WeekSection } from "@/types/week-section-type";
import { http } from "./http";

export const weekSectionApi = {
    create: (courseId: string, data: CreateWeekSectionRequest) => http.post<WeekSection>(`/api/courses/${courseId}/week-sections`, data),

    list: (courseId: string) => http.get<WeekSection[]>(`/api/courses/${courseId}/week-sections`),

    update: (courseId: string, weekSectionId: string, data: UpdateWeekSectionRequest) => http.patch<WeekSection>(`/api/courses/${courseId}/week-sections/${weekSectionId}`, data),

    delete: (courseId: string, weekSectionId: string) => http.delete<void>(`/api/courses/${courseId}/week-sections/${weekSectionId}`),
}