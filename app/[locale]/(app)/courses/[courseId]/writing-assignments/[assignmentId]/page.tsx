"use client";

import AssignmentNote from "@/components/assignment/AssignmentNote";
import AssignmentWritingAttemptCard from "@/components/writing/assignment/AssignmentWritingAttemptCard";
import WritingQuestionPanel from "@/components/writing/WritingQuestionPanel";
import { isNotFoundError } from "@/lib/api/error";
import { writingAssignmentQueries } from "@/lib/queries/writingAssignmentQueries";
import { useQuery } from "@tanstack/react-query";
import { notFound, useParams } from "next/navigation";

export default function WritingAssignmentPage() {
    const { courseId, assignmentId } = useParams<{ courseId: string; assignmentId: string }>();

    const assignmentQuery = useQuery(writingAssignmentQueries.detail(courseId, assignmentId));

    const assignment = assignmentQuery.data;

    const isLoading = assignmentQuery.isLoading;
    const error = assignmentQuery.error;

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

    if (!assignment) return null;

    return (
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1 rounded-2xl border border-border bg-bg p-6">
                <WritingQuestionPanel question={assignment.writingQuestion} />

                <div className="mt-5 border-t border-border pt-4">
                    <AssignmentNote note={assignment.description} />
                </div>
            </div>

            <AssignmentWritingAttemptCard 
                courseId={courseId}
                assignment={assignment} 
            />
        </div>
    );
}