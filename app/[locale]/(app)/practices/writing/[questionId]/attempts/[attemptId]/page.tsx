"use client";

import { practiceAttemptKeys, practiceAttemptQueries } from "@/lib/queries/practiceAttemptQueries";
import { writingQuestionQueries } from "@/lib/queries/writingQuestionQueries";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Splitter } from "antd";
import type { Editor } from "@tiptap/react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import WritingQuestionPanel from "@/components/writing/WritingQuestionPanel";
import WritingEditor from "@/components/writing/WritingEditor";
import CorrectionPanel from "@/components/writing/CorrectionPanel";
import { useDebounce } from "@/hooks/useDebounce";
import { useAiCorrections } from "@/hooks/useAiCorrections";
import { SaveStatus } from "@/types/writing-attempt-type";
import { practiceWritingApi } from "@/lib/api/practiceWritingApi";

type PanelSize = number | string;

const SIZES_TWO_PANELS: PanelSize[] = ["40%", "60%"];
const SIZES_THREE_PANELS: PanelSize[] = ["25%", "50%", "25%"];

export default function WritingAttemptPage() {
    const { questionId, attemptId } = useParams<{ questionId: string; attemptId: string }>();
    const queryClient = useQueryClient();

    const [editor, setEditor] = useState<Editor | null>(null);
    const [showCorrectionPanel, setShowCorrectionPanel] = useState<boolean>(false);
    const [sizes, setSizes] = useState<PanelSize[]>(SIZES_TWO_PANELS);

    const [content, setContent] = useState<string | null>(null);
    const [savedContent, setSavedContent] = useState<string | null>(null);
    const debouncedContent = useDebounce(content, 1500);

    const questionQuery = useQuery(writingQuestionQueries.detail(questionId));
    const attemptQuery = useQuery(practiceAttemptQueries.detail(attemptId));

    const question = questionQuery.data;
    const attempt = attemptQuery.data;

    const isLoading = questionQuery.isLoading || attemptQuery.isLoading;

    const error = questionQuery.error ?? attemptQuery.error;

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

    const { mutate: saveAttempt, isPending: isSaving, isError: isSaveError } = useMutation({
        mutationFn: (value: string) => practiceWritingApi.updateAttempt(attemptId, { content: value }),
        onSuccess: (data, value) => {
            setSavedContent(value);
            queryClient.setQueryData(practiceAttemptKeys.detail(attemptId), data);
        },
    });

    const { generate: generateCorrections, isGenerating } = useAiCorrections({
        editor,
        writingQuestionId: questionId,
        onApplied: openCorrectionPanel,
    });

    useEffect(() => {
        if (debouncedContent === null || debouncedContent === savedContent) return;
        saveAttempt(debouncedContent);
    }, [debouncedContent, savedContent, saveAttempt]);

    let saveStatus: SaveStatus | null = null;
    if (isSaveError) {
        saveStatus = "error";
    } else if (isSaving || (content !== null && content !== savedContent)) {
        saveStatus = "saving";
    } else if (savedContent !== null || attempt) {
        saveStatus = "saved";
    }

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