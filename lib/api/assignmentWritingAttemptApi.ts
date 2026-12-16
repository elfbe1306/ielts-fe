import { WritingAttempt, WritingAttemptSummary } from "@/types/writing-attempt-type";
import { http } from "./http";
import { AssignmentMember } from "@/types/assignment-member-type";

export const assignmentWritingAttemptApi = {
    create: (courseId: string, assignmentId: string) => http.post<WritingAttempt>(`/api/courses/${courseId}/writing-assignments/${assignmentId}/attempts`),

    getMe: (courseId: string, assignmentId: string) => http.get<WritingAttemptSummary | null>(`/api/courses/${courseId}/writing-assignments/${assignmentId}/attempts/me`),

    get: (courseId: string, assignmentId: string, attemptId: string) => http.get<WritingAttempt>(`/api/courses/${courseId}/writing-assignments/${assignmentId}/attempts/${attemptId}`),

    members: (courseId: string, assignmentId: string) => http.get<AssignmentMember[]>(`/api/courses/${courseId}/writing-assignments/${assignmentId}/members`),
}