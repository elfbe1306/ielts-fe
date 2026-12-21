"use client";

import AssignmentWritingDraftView from "@/components/writing/assignment/AssignmentWritingDraftView";
import AssignmentWritingGradingView from "@/components/writing/assignment/AssignmentWritingGradingView";
import AttemptMemberSelect from "@/components/writing/assignment/AttemptMemberSelect";
import WritingResultView from "@/components/writing/practice/PracticeWritingResultView";
import { useAssignmentPresence } from "@/hooks/useAssignmentPresence";
import { useAuth } from "@/hooks/useAuth";
import { isNotFoundError } from "@/lib/api/error";
import { assignmentWritingAttemptQueries } from "@/lib/queries/assignmentWritingAttemptQueries";
import { myMembershipQueries } from "@/lib/queries/courseMemberQueries";
import { writingAssignmentQueries } from "@/lib/queries/writingAssignmentQueries";
import { useRouter } from "@/i18n/navigation";
import { ROUTES } from "@/lib/route";
import { AssignmentMember } from "@/types/assignment-member-type";
import { useQuery } from "@tanstack/react-query";
import { notFound, useParams } from "next/navigation";

export default function AssignmentWritingAttemptPage() {
    const { courseId, assignmentId, attemptId } = useParams<{ courseId: string; assignmentId: string; attemptId: string }>();

    const { user } = useAuth();
    const router = useRouter();

    const onlineUserIds = useAssignmentPresence(assignmentId, user?.id);

    const assignmentQuery = useQuery(writingAssignmentQueries.detail(courseId, assignmentId));
    const attemptQuery = useQuery(assignmentWritingAttemptQueries.detail(courseId, assignmentId, attemptId));
    const myMembershipQuery = useQuery(myMembershipQueries.detail(courseId));
    const myAttemptQuery = useQuery(assignmentWritingAttemptQueries.me(courseId, assignmentId));

    const assignment = assignmentQuery.data;
    const attempt = attemptQuery.data;
    const myMembership = myMembershipQuery.data;
    const myAttempt = myAttemptQuery.data;

    const isLoading = assignmentQuery.isLoading || attemptQuery.isLoading || myMembershipQuery.isLoading || myAttemptQuery.isLoading;

    const error = assignmentQuery.error ?? attemptQuery.error ?? myMembershipQuery.error ?? myAttemptQuery.error;

    const handleSelectMember = (member: AssignmentMember) => {
        if (!member.attempt) return;

        router.push(ROUTES.writingAssignmentAttempt(courseId, assignmentId, member.attempt.id));
    };

    if (isLoading) {
        return <div className="h-96 animate-pulse rounded-2xl border border-border bg-surface" />;
    }

    if (error) {
        if (isNotFoundError(error)) {
            notFound();
        }

        return (
            <div className="rounded-2xl border border-error/40 bg-error-bg px-6 py-10 text-center text-sm text-error">
                {error.message}
            </div>
        );
    }

    if (!assignment || !attempt || !myMembership) return null;

    const isStaff = myMembership.role === "TEACHER" || myMembership.role === "ASSISTANT";
    const isOwner = myAttempt?.id === attempt.id;

    const readOnly = !isStaff && !isOwner;

    if (attempt.status === "DRAFT") {
        return (
            <div className="flex flex-col gap-4">
                <div className="flex justify-end">
                    <AttemptMemberSelect
                        courseId={courseId}
                        assignmentId={assignment.id}
                        attemptId={attemptId}
                        onlineUserIds={onlineUserIds}
                        onChange={handleSelectMember}
                    />
                </div>

                <AssignmentWritingDraftView
                    key={attempt.id}
                    assignment={assignment}
                    attempt={attempt}
                    canCorrect={isStaff}
                    readOnly={readOnly}
                />
            </div>
        );
    }

    if (attempt.status === "SUBMITTED") {
        return <AssignmentWritingGradingView assignment={assignment} attempt={attempt} />;
    }

    return <WritingResultView question={assignment.writingQuestion} attempt={attempt} />;
}