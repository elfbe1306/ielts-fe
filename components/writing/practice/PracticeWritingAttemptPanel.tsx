import { WritingAttemptSummary } from "@/types/writing-attempt-type";
import { useTranslations } from "next-intl";
import { Tag, Tooltip } from "antd";
import Button from "../../Button";
import FileEditIcon from "../../icons/FileEditIcon";
import { Link, useRouter } from "@/i18n/navigation";
import { ROUTES } from "@/lib/route";
import { formatInstant } from "@/lib/utils";
import ArrowRightIcon from "../../icons/ArrowRightIcon";
import CreatePracticeWritingAttemptModal from "../../modals/CreatePracticeWritingAttemptModal";
import { useState } from "react";

type PracticeWritingAttemptPanelProps = {
    questionId: string;
    attempts: WritingAttemptSummary[];
}

export default function PracticeWritingAttemptPanel({ questionId, attempts } : PracticeWritingAttemptPanelProps) {
    const t = useTranslations("writing");
    const router = useRouter();

    const [isCreateAttemptOpen, setIsCreateAttemptOpen] = useState<boolean>(false);

    const draft = attempts.find((attempt) => attempt.status === "DRAFT");

    const handleStartClick = () => {
        if (draft) {
            router.push(ROUTES.practices.writingAttempt(questionId, draft.id));
        } else {
            setIsCreateAttemptOpen(true);
        }
    };

    return (
        <div className="min-w-0 flex-1 rounded-2xl border border-border bg-bg">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-5">
                <p className="font-bold text-fg">{t("practice.attemptPanel.titleLabel")}</p>

                <Button
                    label={draft ? t("practice.attemptPanel.continueAttempt") : t("practice.attemptPanel.start")}
                    type="button"
                    icon={<FileEditIcon className="text-white" width={16} height={16} />}
                    onClick={handleStartClick}
                />
            </div>

            {attempts.length === 0 && (
                <div className="flex flex-col items-center gap-1 px-6 py-12 text-center">
                    <p className="font-semibold text-fg">{t("practice.attemptPanel.emptyTitle")}</p>
                    <p className="text-sm text-muted">{t("practice.attemptPanel.emptySubtitle")}</p>
                </div>
            )}

            {attempts.length > 0 && (
                <div className="flex flex-col">
                    {attempts.map((attempt, index) => {
                        const isMockTest = attempt.mode === "MOCK_TEST";
                        const isDraft = attempt.status === "DRAFT";
                        const attemptNumber = attempts.length - index;
                        const grade = attempt.grade;

                        return (
                            <Link 
                                key={attempt.id}
                                href={ROUTES.practices.writingAttempt(attempt.writingQuestionId, attempt.id)}
                                className="group grid grid-cols-[40px_100px_minmax(0,1fr)_48px_16px] items-center gap-4 border-b border-border px-6 py-4 transition-colors last:border-b-0 hover:bg-surface"
                            >
                                <span className="text-sm font-semibold text-muted">#{attemptNumber}</span>

                                <Tag
                                    color={isMockTest ? "gold" : "blue"}
                                    className="justify-self-start"
                                    style={{ marginInlineEnd: 0, fontSize: 13 }}
                                >
                                    {t(`common.attemptMode.${attempt.mode ?? "PRACTICE"}`)}
                                </Tag>

                                <div className="flex min-w-0 flex-col">
                                    <p className="text-fg">{t(`common.attemptStatus.${attempt.status}`)}</p>
                                    <p className="text-sm text-muted">
                                        {isDraft
                                            ? t("practice.attemptPanel.updated", { date: formatInstant(attempt.updatedAt) })
                                            : t("practice.attemptPanel.submitted", { date: formatInstant(attempt.submittedAt ?? attempt.updatedAt) })}
                                    </p>
                                </div>

                                <div className="text-center">
                                    {grade && (
                                        <Tooltip
                                            placement="left"
                                            title={
                                                <div className="flex min-w-52 flex-col gap-1 py-0.5">
                                                    <div className="flex justify-between gap-4">
                                                        <span>{t("common.criteria.taskResponse")}</span>
                                                        <span className="font-semibold tabular-nums">{grade.taskResponse.score.toFixed(1)}</span>
                                                    </div>
                                                    <div className="flex justify-between gap-4">
                                                        <span>{t("common.criteria.coherenceCohesion")}</span>
                                                        <span className="font-semibold tabular-nums">{grade.coherenceCohesion.score.toFixed(1)}</span>
                                                    </div>
                                                    <div className="flex justify-between gap-4">
                                                        <span>{t("common.criteria.lexicalResource")}</span>
                                                        <span className="font-semibold tabular-nums">{grade.lexicalResource.score.toFixed(1)}</span>
                                                    </div>
                                                    <div className="flex justify-between gap-4">
                                                        <span>{t("common.criteria.grammaticalRange")}</span>
                                                        <span className="font-semibold tabular-nums">{grade.grammaticalRange.score.toFixed(1)}</span>
                                                    </div>
                                                </div>
                                            }
                                        >
                                            <span className="cursor-help text-lg font-bold tabular-nums text-fg">
                                                {grade.overall.toFixed(1)}
                                            </span>
                                        </Tooltip>
                                    )}
                                </div>

                                <ArrowRightIcon
                                    width={16}
                                    height={16}
                                    className="text-muted transition-transform duration-200 group-hover:translate-x-1"
                                />
                            </Link>
                        );
                    })}
                </div>
            )}

            <CreatePracticeWritingAttemptModal
                questionId={questionId}
                isOpen={isCreateAttemptOpen}
                onClose={() => setIsCreateAttemptOpen(false)}
            />
        </div>
    );
}