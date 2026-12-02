import { QUESTION_TYPE_LABELS, TASK_TYPE_COLORS, TASK_TYPE_LABELS, WritingQuestion } from "@/types/writing-question-type";
import { Image, Tag } from "antd";
import { useTranslations } from "next-intl";

type WritingQuestionPanelProps = {
    question: WritingQuestion;
};

export default function WritingQuestionPanel({ question }: WritingQuestionPanelProps) {
    const t = useTranslations("writingWorkspace.writingQuestionPanel");

    const isTask1 = question.taskType === "TASK_1";
    const durationMinutes = isTask1 ? 20 : 40;
    const minWords = isTask1 ? 150 : 250;

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center gap-1.5">
                <Tag variant="filled" color={TASK_TYPE_COLORS[question.taskType]} style={{ marginInlineEnd: 0, fontSize: 14 }}>
                    {TASK_TYPE_LABELS[question.taskType]}
                </Tag>
                <Tag variant="filled" style={{ marginInlineEnd: 0, fontSize: 14 }}>
                    {QUESTION_TYPE_LABELS[question.questionType]}
                </Tag>
            </div>

            <p className="text-lg font-semibold text-fg">{t("titleLabel")}</p>

            <p className="text-sm text-muted">
                {`You should spend about ${durationMinutes} minutes on this task. Write at least ${minWords} words.`}
            </p>

            <div className="whitespace-pre-line rounded-xl bg-surface p-4 leading-relaxed text-fg">
                {question.prompt}
            </div>

            <p className="text-sm text-muted">
                {isTask1
                    ? "Summarise the information by selecting and reporting the main features, and make comparisons where relevant."
                    : "Give reasons for your answer and include any relevant examples from your own knowledge or experience."}
            </p>

            {isTask1 && question.imageUrl && (
                <div className="flex h-80 shrink-0">
                    <Image
                        src={question.imageUrl}
                        alt={""}
                        rootClassName="h-full w-full"
                        style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                </div>
            )}
        </div>
    );
}