import { CourseMemberRole } from "./course-member-type";
import { WritingAttemptStatus, WritingGrade } from "./writing-attempt-type";

export type AssignmentMemberAttempt = {
    id: string;
    status: WritingAttemptStatus;
    grade: WritingGrade | null;
};

export type AssignmentMember = {
    id: string;
    fullName: string;
    role: CourseMemberRole;
    attempt: AssignmentMemberAttempt | null;
};