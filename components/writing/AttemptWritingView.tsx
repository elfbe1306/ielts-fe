import { practiceAttemptKeys } from "@/lib/queries/practiceAttemptQueries";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Splitter } from "antd";
import { useEditorState, type Editor } from "@tiptap/react";
import { useEffect, useState } from "react";
import WritingQuestionPanel from "@/components/writing/WritingQuestionPanel";
import WritingEditor from "@/components/writing/WritingEditor";
import CorrectionPanel from "@/components/writing/CorrectionPanel";
import { getActiveCorrectionId } from "@/components/writing/CorrectionMark";
import { useDebounce } from "@/hooks/useDebounce";
import { useAiCorrections } from "@/hooks/useAiCorrections";
import useSubmitAttempt from "@/hooks/useSubmitAttempt";
import { practiceWritingApi } from "@/lib/api/practiceWritingApi";
import { SaveStatus, WritingAttempt } from "@/types/writing-attempt-type";
import { WritingQuestion } from "@/types/writing-question-type";

type PanelSize = number | string;

const SIZES_TWO_PANELS: PanelSize[] = ["40%", "60%"];
const SIZES_THREE_PANELS: PanelSize[] = ["25%", "50%", "25%"];

type AttemptWritingViewProps = {
    question: WritingQuestion;
    attempt: WritingAttempt;
};

export default function AttemptWritingView({ question, attempt } : AttemptWritingViewProps) {
    const queryClient = useQueryClient();

    const [editor, setEditor] = useState<Editor | null>(null);
    const [showCorrectionPanel, setShowCorrectionPanel] = useState<boolean>(false);
    const [sizes, setSizes] = useState<PanelSize[]>(SIZES_TWO_PANELS);

    const [content, setContent] = useState<string | null>(null);
    const [savedContent, setSavedContent] = useState<string | null>(null);
    const debouncedContent = useDebounce(content, 1500);

    const openCorrectionPanel = () => {
        if (showCorrectionPanel) return;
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
        mutationFn: (value: string) => practiceWritingApi.updateAttempt(attempt.id, { content: value }),
        onSuccess: (data, value) => {
            setSavedContent(value);
            queryClient.setQueryData(practiceAttemptKeys.detail(attempt.id), data);
        },
    });

    const { submit: submitAttempt, isSubmitting } = useSubmitAttempt({
        editor,
        questionId: attempt.writingQuestionId,
        attemptId: attempt.id,
    });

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
        <Splitter className="rounded-2xl border border-border bg-bg" onResize={setSizes}>
            <Splitter.Panel size={sizes[0]} min="20%" max="50%">
                <div className="p-6">
                    <WritingQuestionPanel question={question} />
                </div>
            </Splitter.Panel>

            <Splitter.Panel size={sizes[1]} min="30%">
                <div className="p-6">
                    <WritingEditor
                        isCorrectionPanelOpen={showCorrectionPanel}
                        onToggleCorrectionPanel={handleToggleCorrectionPanel}
                        onEditorChange={setEditor}
                        initialContent={attempt.originalContent}
                        onContentChange={setContent}
                        saveStatus={saveStatus}
                        onFix={generateCorrections}
                        isFixing={isGenerating}
                        onSubmit={submitAttempt}
                        isSubmitting={isSubmitting}
                    />
                </div>
            </Splitter.Panel>

            {showCorrectionPanel && (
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