"use client";

import { writingQuestionQueries } from "@/lib/queries/writingQuestionQueries";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

export default function WritingPracticeQuestionPage() {
    const { questionId } = useParams<{ questionId: string }>();

    const { data, isLoading } = useQuery(writingQuestionQueries.detail(questionId));

    return (
        <>

        </>
    );
}