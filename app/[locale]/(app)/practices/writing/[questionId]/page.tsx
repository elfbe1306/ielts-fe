"use client";

import CorrectionPanel from "@/components/writing/CorrectionPanel";
import WritingEditor from "@/components/writing/WritingEditor";
import WritingQuestionPanel from "@/components/writing/WritingQuestionPanel";
import { writingQuestionQueries } from "@/lib/queries/writingQuestionQueries";
import { useQuery } from "@tanstack/react-query";
import { Splitter } from "antd";
import { useParams } from "next/navigation";
import { useState } from "react";
import type { Editor } from "@tiptap/react";

type PanelSize = number | string;

const SIZES_TWO_PANELS: PanelSize[] = ["40%", "60%"];
const SIZES_THREE_PANELS: PanelSize[] = ["25%", "50%", "25%"];

export default function WritingPracticeQuestionPage() {
    const { questionId } = useParams<{ questionId: string }>();

    const [editor, setEditor] = useState<Editor | null>(null);
    const [showCorrectionPanel, setShowCorrectionPanel] = useState<boolean>(false);
    const [sizes, setSizes] = useState<PanelSize[]>(SIZES_TWO_PANELS);

    const { data: question, isLoading, error } = useQuery(writingQuestionQueries.detail(questionId));

    const handleToggleCorrectionPanel = () => {
        if (showCorrectionPanel) {
            setShowCorrectionPanel(false);
            setSizes(SIZES_TWO_PANELS);
        } else {
            setShowCorrectionPanel(true);
            setSizes(SIZES_THREE_PANELS);
        }
    };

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

    if (!question) return null;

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