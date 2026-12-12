"use client";

import PracticeWritingAttemptPanel from "@/components/writing/practice/PracticeWritingAttemptPanel";
import WritingQuestionPanel from "@/components/writing/WritingQuestionPanel";
import { practiceWritingAttemptQueries } from "@/lib/queries/practiceWritingAttemptQueries";
import { writingQuestionQueries } from "@/lib/queries/writingQuestionQueries";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

export default function PracticeWritingQuestionPage() {
    const { questionId } = useParams<{ questionId: string }>();

    const questionQuery = useQuery(writingQuestionQueries.detail(questionId));
    const attemptsQuery = useQuery(practiceWritingAttemptQueries.list(questionId));

    const question = questionQuery.data;
    const attempts = attemptsQuery.data ?? [];

    const isLoading = questionQuery.isLoading || attemptsQuery.isLoading;

    const error = questionQuery.error ?? attemptsQuery.error;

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

    if (!question) return null;

    return (
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1 rounded-2xl border border-border bg-bg p-6">
                <WritingQuestionPanel question={question} />
            </div>

            <PracticeWritingAttemptPanel
                questionId={questionId}
                attempts={attempts}
            />
        </div>
    );
}