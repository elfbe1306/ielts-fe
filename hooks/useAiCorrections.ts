import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import type { Editor } from "@tiptap/react";
import { writingAiApi } from "@/lib/api/writingAiApi";
import { useAppMessage } from "@/contexts/message-context";
import { applyAiCorrections, buildTextIndex } from "@/lib/ai-correction";
import { collectCorrections, CORRECTION_MARK_NAME } from "@/components/writing/CorrectionMark";
import { GenerateCorrectionsRequest } from "@/types/writing-correction-type";

type UseAiCorrectionsOptions = {
    editor: Editor | null;
    writingQuestionId: string | undefined;
    onApplied: () => void;
};

export function useAiCorrections({ editor, writingQuestionId, onApplied }: UseAiCorrectionsOptions) {
    const message = useAppMessage();
    const t = useTranslations("writingWorkspace.aiCorrection");

    const { mutate, isPending } = useMutation({
        mutationFn: (request: GenerateCorrectionsRequest) => writingAiApi.generateCorrections(request),
        onSuccess: (data) => {
            if (!editor) return;

            const { applied, skipped } = applyAiCorrections(editor, data.corrections);

            if (applied === 0 && skipped === 0) {
                message.info(t("noCorrections"));
                return;
            }

            if (applied > 0) {
                message.success(t("applied", { count: applied }));
                onApplied();
            }

            if (skipped > 0) {
                message.warning(t("skipped", { count: skipped }));
            }
        },
        onError: (error) => {
            message.error(error.message);
        },
    });

    const generate = () => {
        if (!editor || !writingQuestionId) return;

        const pendingCount = collectCorrections(editor.state.doc, CORRECTION_MARK_NAME).length;

        if (pendingCount > 0) {
            message.warning(t("pendingCorrections", { count: pendingCount }));
            return;
        }

        const { text } = buildTextIndex(editor.state.doc);

        if (text.trim() === "") {
            message.warning(t("emptyEssay"));
            return;
        }

        mutate({ writingQuestionId, essay: text });
    };

    return { generate, isGenerating: isPending };
}