import { CreateWritingAssignmentRequest, UpdateWritingAssignmentRequest, WritingAssignment } from "@/types/writing-assignment-type";
import { http } from "./http";

export const writingAssignmentApi = {
    create: (courseId: string, weekSectionId: string, data: CreateWritingAssignmentRequest) =>
        http.post<WritingAssignment>(`/api/courses/${courseId}/week-sections/${weekSectionId}/writing-assignments`, data),

    get: (courseId: string, assignmentId: string) =>
        http.get<WritingAssignment>(`/api/courses/${courseId}/writing-assignments/${assignmentId}`),

    update: (courseId: string, assignmentId: string, data: UpdateWritingAssignmentRequest) =>
        http.patch<WritingAssignment>(`/api/courses/${courseId}/writing-assignments/${assignmentId}`, data),

    delete: (courseId: string, assignmentId: string) =>
        http.delete<void>(`/api/courses/${courseId}/writing-assignments/${assignmentId}`),
}