import { practiceWritingAttemptKeys } from "@/lib/queries/practiceWritingAttemptQueries";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Splitter } from "antd";
import { useEditorState, type Editor } from "@tiptap/react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import WritingQuestionPanel from "@/components/writing/WritingQuestionPanel";
import PracticeWritingEditor from "@/components/writing/practice/PracticeWritingEditor";
import CorrectionPanel from "@/components/writing/CorrectionPanel";
import { collectCorrections, CORRECTION_MARK_NAME, getActiveCorrectionId } from "@/components/writing/CorrectionMark";
import { useAppMessage } from "@/contexts/message-context";
import { useDebounce } from "@/hooks/useDebounce";
import { useAiCorrections } from "@/hooks/useAiCorrections";
import { buildTextIndex } from "@/lib/ai-correction";
import { practiceWritingAttemptApi } from "@/lib/api/practiceWritingAttemptApi";
import { SaveStatus, SaveWritingAttemptRequest, WritingAttempt } from "@/types/writing-attempt-type";
import { WritingQuestion } from "@/types/writing-question-type";

type PanelSize = number | string;

const SIZES_TWO_PANELS: PanelSize[] = ["40%", "60%"];
const SIZES_THREE_PANELS: PanelSize[] = ["25%", "50%", "25%"];

type PracticeWritingDraftViewProps = {
    question: WritingQuestion;
    attempt: WritingAttempt;
};

export default function PracticeWritingDraftView({ question, attempt } : PracticeWritingDraftViewProps) {
    const t = useTranslations("writing.submitAttempt");
    const queryClient = useQueryClient();
    const message = useAppMessage();

    const isMockTest = attempt.mode === "MOCK_TEST";

    const [editor, setEditor] = useState<Editor | null>(null);
    const [showCorrectionPanel, setShowCorrectionPanel] = useState<boolean>(false);
    const [sizes, setSizes] = useState<PanelSize[]>(SIZES_TWO_PANELS);

    const [content, setContent] = useState<string | null>(null);
    const [savedContent, setSavedContent] = useState<string | null>(null);
    const debouncedContent = useDebounce(content, 1500);

    const openCorrectionPanel = () => {
        if (isMockTest || showCorrectionPanel) return;
        setShowCorrectionPanel(true);
        setSizes(SIZES_THREE_PANELS);
    };

    const handleToggleCorrectionPanel = () => {
        if (showCorrectionPanel) {
            setShowCorrectionPanel(false);
            setSizes(SIZES_TWO_PANELS);
        } else {
            openCorrectionPanel();
        }
    };

    const activeCorrectionId = useEditorState({
        editor,
        selector: ({ editor }) => (editor ? getActiveCorrectionId(editor.state) : null),
    }) ?? null;

    const [prevActiveId, setPrevActiveId] = useState<string | null>(null);
    if (activeCorrectionId !== prevActiveId) {
        setPrevActiveId(activeCorrectionId);

        if (activeCorrectionId) {
            openCorrectionPanel();
        }
    }

    const { mutate: saveAttempt, isPending: isSaving, isError: isSaveError } = useMutation({
        mutationFn: (value: string) => practiceWritingAttemptApi.update(attempt.id, { content: value }),
        onSuccess: (data, value) => {
            setSavedContent(value);
            queryClient.setQueryData(practiceWritingAttemptKeys.detail(attempt.id), data);
        },
    });

    const { mutate: submitMutate, isPending: isSubmitting } = useMutation({
        mutationFn: (data: SaveWritingAttemptRequest) => practiceWritingAttemptApi.submit(attempt.id, data),
        onSuccess: (data) => {
            queryClient.setQueryData(practiceWritingAttemptKeys.detail(attempt.id), data);
            queryClient.invalidateQueries({ queryKey: practiceWritingAttemptKeys.list(attempt.writingQuestionId) });
        },
        onError: (error) => {
            message.error(error.message);
        },
    });

    const submitAttempt = () => {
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

        submitMutate({ content: JSON.stringify(editor.getJSON()) });
    };

    const { generate: generateCorrections, isGenerating } = useAiCorrections({
        editor,
        writingQuestionId: attempt.writingQuestionId,
        onApplied: openCorrectionPanel,
    });

    useEffect(() => {
        if (debouncedContent === null || debouncedContent === savedContent) return;
        saveAttempt(debouncedContent);
    }, [debouncedContent, savedContent, saveAttempt]);

    let saveStatus: SaveStatus = "saved";
    if (isSaveError) {
        saveStatus = "error";
    } else if (isSaving || (content !== null && content !== savedContent)) {
        saveStatus = "saving";
    }

    return (
        <Splitter className="h-[calc(100dvh-10rem)] min-h-144 rounded-2xl border border-border bg-bg" onResize={setSizes}>
            <Splitter.Panel size={sizes[0]} min="20%" max="50%">
                <div className="p-6">
                    <WritingQuestionPanel question={question} />
                </div>
            </Splitter.Panel>

            <Splitter.Panel size={sizes[1]} min="30%">
                <div className="h-full p-6">
                    <PracticeWritingEditor
                        isCorrectionPanelOpen={showCorrectionPanel}
                        onToggleCorrectionPanel={isMockTest ? undefined : handleToggleCorrectionPanel}
                        onEditorChange={setEditor}
                        initialContent={attempt.originalContent}
                        onContentChange={setContent}
                        saveStatus={saveStatus}
                        onFix={isMockTest ? undefined : generateCorrections}
                        isFixing={isGenerating}
                        onSubmit={submitAttempt}
                        isSubmitting={isSubmitting}
                    />
                </div>
            </Splitter.Panel>

            {!isMockTest && showCorrectionPanel && (
                <Splitter.Panel size={sizes[2]} min="20%" max="40%">
                    <div className="relative h-full">
                        <div className="absolute inset-0 flex flex-col p-6">
                            <CorrectionPanel editor={editor} />
                        </div>
                    </div>
                </Splitter.Panel>
            )}
        </Splitter>
    );
}