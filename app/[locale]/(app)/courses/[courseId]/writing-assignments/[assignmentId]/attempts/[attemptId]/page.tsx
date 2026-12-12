"use client";

import AssignmentAttemptGradingView from "@/components/assignment/AssignmentAttemptGradingView";
import AssignmentAttemptWritingView from "@/components/assignment/AssignmentAttemptWritingView";
import AttemptResultView from "@/components/writing/AttemptResultView";
import { assignmentWritingAttemptQueries } from "@/lib/queries/assignmentWritingAttemptQueries";
import { writingAssignmentQueries } from "@/lib/queries/writingAssignmentQueries";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

export default function AssignmentwritingAttemptPage() {
    const { courseId, assignmentId, attemptId } = useParams<{ courseId: string; assignmentId: string; attemptId: string }>();

    const assignmentQuery = useQuery(writingAssignmentQueries.detail(courseId, assignmentId));
    const attemptQuery = useQuery(assignmentWritingAttemptQueries.detail(courseId, assignmentId, attemptId));

    const assignment = assignmentQuery.data;
    const attempt = attemptQuery.data;

    const isLoading = assignmentQuery.isLoading || attemptQuery.isLoading;

    const error = assignmentQuery.error ?? attemptQuery.error;

    if (isLoading) {
        return <div className="h-96 animate-pulse rounded-2xl border border-border bg-surface" />;
    }

    if (error) {
        return (
            <div className="rounded-2xl border border-error/40 bg-error-bg px-6 py-10 text-center text-sm text-error">
                {error.message}
            </div>
        );
    }

    if (!assignment || !attempt) return null;

    if (attempt.status === "DRAFT") {
        return <AssignmentAttemptWritingView courseId={courseId} assignment={assignment} attempt={attempt} />;
    }

    if (attempt.status === "SUBMITTED") {
        return <AssignmentAttemptGradingView assignment={assignment} attempt={attempt} />;
    }

    return <AttemptResultView question={assignment.writingQuestion} attempt={attempt} />;
}