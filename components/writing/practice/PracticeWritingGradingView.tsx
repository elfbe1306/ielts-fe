import { WritingAttempt } from "@/types/writing-attempt-type";
import GradingProgress from "./GradingProgress";
import { useAiGrade } from "@/hooks/useAiGrade";
import { useEffect, useRef } from "react";

type PracticeWritingGradingViewProps = {
    attempt: WritingAttempt;
};

export default function PracticeWritingGradingView({ attempt } : PracticeWritingGradingViewProps) {
    const { grade, isSaving, isDone, isFailed } = useAiGrade({
        attemptId: attempt.id,
        originalContent: attempt.originalContent,
        writingQuestionId: attempt.writingQuestionId
    });

    const hasStartedRef = useRef<boolean>(false);

    useEffect(() => {
        if (hasStartedRef.current) return;

        hasStartedRef.current = true;
        grade();
    }, [grade]);

    let currentStep = 1;
    if (isDone) {
        currentStep = 3;
    } else if (isSaving) {
        currentStep = 2;
    }

    return (
        <GradingProgress
            mode={attempt.mode}
            currentStep={currentStep}
            isFailed={isFailed}
            onRetry={grade}
        />
    );
}