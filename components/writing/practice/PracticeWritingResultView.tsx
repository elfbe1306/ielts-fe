import { CriterionGrade, WritingAttempt } from "@/types/writing-attempt-type";
import { WritingQuestion } from "@/types/writing-question-type";
import { Splitter } from "antd";
import { useTranslations } from "next-intl";
import WritingQuestionPanel from "../WritingQuestionPanel";
import { useState } from "react";
import { useEditorState, type Editor } from "@tiptap/react";
import CorrectionPanel from "../CorrectionPanel";
import PracticeWritingEditor from "./PracticeWritingEditor";
import { getActiveCorrectionId } from "../CorrectionMark";

type PanelSize = number | string;

const SIZES_TWO_PANELS: PanelSize[] = ["40%", "60%"];
const SIZES_THREE_PANELS: PanelSize[] = ["25%", "50%", "25%"];

type PracticeWritingResultViewProps = {
    question: WritingQuestion;
    attempt: WritingAttempt;
};

type CriterionCardProps = {
    label: string;
    grade: CriterionGrade;
    borderClass: string;
    textClass: string;
};

function CriterionCard({ label, grade, borderClass, textClass } : CriterionCardProps) {
    return (
        <div className={`flex flex-col gap-1.5 rounded-2xl border border-t-4 border-border bg-bg p-4 ${borderClass}`}>
            <div className="flex items-baseline justify-between gap-2">
                <p className={`text-sm font-semibold ${textClass}`}>{label}</p>
                <p className="text-2xl font-bold tabular-nums text-fg">{grade.score.toFixed(1)}</p>
            </div>

            {grade.feedback && (
                <p className="text-sm text-fg">{grade.feedback}</p>
            )}
        </div>
    );
}

type OverallCardProps = {
    scoreLabel: string;
    feedbackLabel: string;
    score: number;
    feedback?: string | null;
};

function OverallCard({ scoreLabel, feedbackLabel, score, feedback } : OverallCardProps) {
    return (
        <div className="flex flex-row items-center gap-5 rounded-2xl border border-border bg-bg p-5">
            <div className="flex size-28 shrink-0 flex-col items-center justify-center gap-1 rounded-full border-3 border-accent bg-accent-bg">
                <p className="text-sm font-semibold text-accent">{scoreLabel}</p>
                <p className="text-4xl font-bold leading-none tabular-nums text-accent">{score.toFixed(1)}</p>
            </div>

            {feedback && (
                <div className="flex flex-col gap-1.5">
                    <p className="text-sm font-semibold text-fg">{feedbackLabel}</p>
                    <p className="text-sm text-fg">{feedback}</p>
                </div>
            )}
        </div>
    );
}

export default function PracticeWritingResultView({ question, attempt } : PracticeWritingResultViewProps) {
    const t = useTranslations("writing");

    const [showCorrectionPanel, setShowCorrectionPanel] = useState<boolean>(false);
    const [sizes, setSizes] = useState<PanelSize[]>(SIZES_TWO_PANELS);
    const [editor, setEditor] = useState<Editor | null>(null);

    const grade = attempt.grade;

    const handleToggleCorrectionPanel = () => {
        const next = !showCorrectionPanel;
        setShowCorrectionPanel(next);
        setSizes(next ? SIZES_THREE_PANELS : SIZES_TWO_PANELS);
    };

    const activeCorrectionId = useEditorState({
        editor,
        selector: ({ editor }) => (editor ? getActiveCorrectionId(editor.state) : null),
    }) ?? null;

    const [prevActiveId, setPrevActiveId] = useState<string | null>(null);
    if (activeCorrectionId !== prevActiveId) {
        setPrevActiveId(activeCorrectionId);

        if (activeCorrectionId && !showCorrectionPanel) {
            setShowCorrectionPanel(true);
            setSizes(SIZES_THREE_PANELS);
        }
    }

    return (
        <div className="flex flex-col gap-4">
            {grade && (
                <div className="flex flex-col gap-3">
                    <OverallCard
                        scoreLabel={t("result.overallScore")}
                        feedbackLabel={t("result.overallFeedback")}
                        score={grade.overall}
                        feedback={grade.generalFeedback}
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <CriterionCard
                            label={t("common.criteria.taskResponse")}
                            grade={grade.taskResponse}
                            borderClass="border-t-tr"
                            textClass="text-tr"
                        />
                        <CriterionCard
                            label={t("common.criteria.coherenceCohesion")}
                            grade={grade.coherenceCohesion}
                            borderClass="border-t-cc"
                            textClass="text-cc"
                        />
                        <CriterionCard
                            label={t("common.criteria.lexicalResource")}
                            grade={grade.lexicalResource}
                            borderClass="border-t-lr"
                            textClass="text-lr"
                        />
                        <CriterionCard
                            label={t("common.criteria.grammaticalRange")}
                            grade={grade.grammaticalRange}
                            borderClass="border-t-gra"
                            textClass="text-gra"
                        />
                    </div>
                </div>
            )}

            <Splitter className="h-[calc(100dvh-10rem)] min-h-144 rounded-2xl border border-border bg-bg" onResize={setSizes}>
                <Splitter.Panel size={sizes[0]} min="20%" max="50%">
                    <div className="p-6">
                        <WritingQuestionPanel question={question} />
                    </div>
                </Splitter.Panel>

                <Splitter.Panel size={sizes[1]} min="30%">
                    <div className="h-full p-6">
                        <PracticeWritingEditor
                            readOnly
                            isCorrectionPanelOpen={showCorrectionPanel}
                            onToggleCorrectionPanel={handleToggleCorrectionPanel}
                            onEditorChange={setEditor}
                            initialContent={attempt.gradedContent}
                        />
                    </div>
                </Splitter.Panel>

                {showCorrectionPanel && (
                    <Splitter.Panel size={sizes[2]} min="20%" max="40%">
                        <div className="relative h-full">
                            <div className="absolute inset-0 flex flex-col p-6">
                                <CorrectionPanel editor={editor} readOnly />
                            </div>
                        </div>
                    </Splitter.Panel>
                )}
            </Splitter>
        </div>
    );
}