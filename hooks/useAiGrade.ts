import { useAppMessage } from "@/contexts/message-context";
import { writingAiApi } from "@/lib/api/writingAiApi";
import { practiceWritingApi } from "@/lib/api/practiceWritingApi";
import { practiceAttemptKeys } from "@/lib/queries/practiceAttemptQueries";
import { buildGradedContent, getEssayText } from "@/lib/graded-content";
import { GenerateGradeRequest } from "@/types/writing-correction-type";
import { GradePracticeAttemptRequest } from "@/types/writing-attempt-type";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type UseAiGradeOptions = {
    attemptId: string;
    originalContent: string | null;
    writingQuestionId: string;
};

export function useAiGrade({ attemptId, originalContent, writingQuestionId } : UseAiGradeOptions) {
    const queryClient = useQueryClient();
    const message = useAppMessage();

    const saveMutation = useMutation({
        mutationFn: (request: GradePracticeAttemptRequest) => practiceWritingApi.gradeAttempt(attemptId, request),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: practiceAttemptKeys.list(writingQuestionId) });
            setTimeout(() => {
                queryClient.setQueryData(practiceAttemptKeys.detail(attemptId), data);
            }, 2000);
        },
        onError: (error) => {
            message.error(error.message);
        }
    });

    const gradeMutation = useMutation({
        mutationFn: (request: GenerateGradeRequest) => writingAiApi.generateGrade(request),
        onSuccess: (data) => {
            if (!originalContent) return;

            const gradedContent = buildGradedContent(originalContent, data.corrections);

            saveMutation.mutate({ grade: data.grade, gradedContent });
        },
        onError: (error) => {
            message.error(error.message);
        }
    });

    const grade = () => {
        if (!originalContent) return;

        gradeMutation.mutate({
            writingQuestionId,
            essay: getEssayText(originalContent)
        });
    }

    return {
        grade,
        isSaving: saveMutation.isPending,
        isDone: saveMutation.isSuccess,
        isFailed: gradeMutation.isError || saveMutation.isError,
    };
}