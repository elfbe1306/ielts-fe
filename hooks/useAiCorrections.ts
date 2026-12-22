import { useCallback, useSyncExternalStore } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import type { Editor } from "@tiptap/react";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { writingAiApi } from "@/lib/api/writingAiApi";
import { useAppMessage } from "@/contexts/message-context";
import { applyAiCorrections, buildTextIndex } from "@/lib/ai-correction";
import { collectCorrections, CORRECTION_MARK_NAME } from "@/components/writing/CorrectionMark";
import { GenerateCorrectionsRequest } from "@/types/writing-correction-type";

const AI_CORRECTING_FIELD = "aiCorrecting";

type UseAiCorrectionsOptions = {
    editor: Editor | null;
    writingQuestionId: string;
    onApplied: () => void;
    provider?: HocuspocusProvider | null;
};

function findOtherAiRunner(provider: HocuspocusProvider | null | undefined): string | null {
    const awareness = provider?.awareness;
    if (!awareness) return null;

    for (const [clientId, state] of awareness.getStates()) {
        if (clientId === awareness.clientID) continue;

        if (state[AI_CORRECTING_FIELD]) {
            return state.user?.name ?? "";
        }
    }

    return null;
}

export function useAiCorrections({ editor, writingQuestionId, onApplied, provider }: UseAiCorrectionsOptions) {
    const t = useTranslations("writing.aiCorrection");
    const message = useAppMessage();

    const subscribe = useCallback((onChange: () => void) => {
        const awareness = provider?.awareness;
        if (!awareness) return () => {};

        awareness.on("change", onChange);
        return () => awareness.off("change", onChange);
    }, [provider]);

    const otherAiRunner = useSyncExternalStore(
        subscribe,
        () => findOtherAiRunner(provider),
        () => null,
    );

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
        onSettled: () => {
            provider?.setAwarenessField(AI_CORRECTING_FIELD, false);
        },
    });

    const generate = () => {
        if (!editor || !writingQuestionId) return;

        if (otherAiRunner !== null) {
            message.warning(t("otherRunning", { name: otherAiRunner }));
            return;
        }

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

        provider?.setAwarenessField(AI_CORRECTING_FIELD, true);

        mutate({ writingQuestionId, essay: text });
    };

    return { generate, isGenerating: isPending || otherAiRunner !== null };
}