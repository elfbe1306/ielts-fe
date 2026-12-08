import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import type { Editor } from "@tiptap/react";
import { useAppMessage } from "@/contexts/message-context";
import { SaveWritingAttemptRequest } from "@/types/writing-attempt-type";
import { practiceWritingApi } from "@/lib/api/practiceWritingApi";
import { buildTextIndex } from "@/lib/ai-correction";
import { practiceAttemptKeys } from "@/lib/queries/practiceAttemptQueries";
import { collectCorrections, CORRECTION_MARK_NAME } from "@/components/writing/CorrectionMark";

type UseSubmitAttemptOptions = {
    editor: Editor | null;
    questionId: string;
    attemptId: string;
};

export default function useSubmitAttempt({ editor, questionId, attemptId } : UseSubmitAttemptOptions) {
    const t = useTranslations("writingWorkspace.submitAttempt");
    const queryClient = useQueryClient();
    const message = useAppMessage();

    const { mutate, isPending } = useMutation({
        mutationFn: (data: SaveWritingAttemptRequest) => practiceWritingApi.submitAttempt(attemptId, data),
        onSuccess: (data) => {
            queryClient.setQueryData(practiceAttemptKeys.detail(attemptId), data);
            queryClient.invalidateQueries({ queryKey: practiceAttemptKeys.list(questionId) });
        },
        onError: (error) => {
            message.error(error.message);
        }
    });

    const submit = () => {
        if (!editor) return;

        const { text } = buildTextIndex(editor.state.doc);

        if (text.trim() === "") {
            message.warning(t("emptyEssay"));
            return;
        }

        const pendingCount = collectCorrections(editor.state.doc, CORRECTION_MARK_NAME).length;

        if (pendingCount > 0) {
            message.warning(t("pendingCorrections", { count: pendingCount }));
            return;
        }

        mutate({ content: JSON.stringify(editor.getJSON()) });
    };

    return { submit, isSubmitting: isPending };
}