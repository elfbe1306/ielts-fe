"use client";

import PracticeWritingGradingView from "@/components/writing/practice/PracticeWritingGradingView";
import PracticeWritingDraftView from "@/components/writing/practice/PracticeWritingDraftView";
import PracticeWritingResultView from "@/components/writing/practice/PracticeWritingResultView";
import { practiceWritingAttemptQueries } from "@/lib/queries/practiceWritingAttemptQueries";
import { writingQuestionQueries } from "@/lib/queries/writingQuestionQueries";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

export default function PracticeWritingAttemptPage() {
    const { questionId, attemptId } = useParams<{ questionId: string; attemptId: string }>();

    const questionQuery = useQuery(writingQuestionQueries.detail(questionId));
    const attemptQuery = useQuery(practiceWritingAttemptQueries.detail(attemptId));

    const question = questionQuery.data;
    const attempt = attemptQuery.data;

    const isLoading = questionQuery.isLoading || attemptQuery.isLoading;

    const error = questionQuery.error ?? attemptQuery.error;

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

    if (!question || !attempt) return null;

    if (attempt.status === "DRAFT") {
        return <PracticeWritingDraftView question={question} attempt={attempt} />;
    }

    if (attempt.status === "SUBMITTED") {
        return <PracticeWritingGradingView attempt={attempt} />;
    }

    return <PracticeWritingResultView question={question} attempt={attempt} />;
}