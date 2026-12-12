import { useTranslations } from "next-intl";
import Modal from "./Modal";
import PencilIcon from "../icons/PencilIcon";
import ClockIcon from "../icons/ClockIcon";
import CheckCircleIcon from "../icons/CheckCircleIcon";
import CloseIcon from "../icons/CloseIcon";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { practiceWritingAttemptApi } from "@/lib/api/practiceWritingAttemptApi";
import { practiceWritingAttemptKeys } from "@/lib/queries/practiceWritingAttemptQueries";
import { WritingAttemptMode } from "@/types/writing-attempt-type";
import { useRouter } from "@/i18n/navigation";
import { ROUTES } from "@/lib/route";
import { useAppMessage } from "@/contexts/message-context";

type CreatePracticeWritingAttemptModalProps = {
    questionId: string;
    isOpen: boolean;
    onClose: () => void;
};

type ModeFeatureProps = {
    included: boolean;
    label: string;
};

function ModeFeature({ included, label } : ModeFeatureProps) {
    return (
        <li className="flex items-center gap-2.5">
            {included ? (
                <CheckCircleIcon width={16} height={16} className="flex-none text-success" />
            ) : (
                <CloseIcon width={16} height={16} className="flex-none text-error" />
            )}

            <span className={included ? "text-fg" : "text-muted"}>{label}</span>
        </li>
    );
}

export default function CreatePracticeWritingAttemptModal({ questionId, isOpen, onClose } : CreatePracticeWritingAttemptModalProps) {
    const t = useTranslations("writingWorkspace.writingAttemptPanel.createAttemptModal");
    const queryClient = useQueryClient();
    const router = useRouter();
    const message = useAppMessage();

    const { mutate: createAttempt, isPending: isCreating } = useMutation({
        mutationFn: (mode: WritingAttemptMode) => practiceWritingAttemptApi.create(questionId, { mode }),
        onSuccess: (attempt) => {
            queryClient.invalidateQueries({ queryKey: practiceWritingAttemptKeys.list(questionId) });
            onClose();
            router.push(ROUTES.practices.writingAttempt(questionId, attempt.id));
        },
        onError: (error) => {
            message.error(error.message);
        },
    });

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={t("title")}
            subtitle={t("subtitle")}
            size="2xl"
        >
            <div className="grid grid-cols-2 gap-4">
                <button
                    type="button"
                    disabled={isCreating}
                    onClick={() => createAttempt("PRACTICE")}
                    className="flex cursor-pointer flex-col items-start gap-2 rounded-xl border-2 border-border bg-bg p-5 text-left transition-colors hover:border-accent hover:bg-accent-bg/40 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <span className="flex size-11 items-center justify-center rounded-xl bg-accent-bg text-accent">
                        <PencilIcon width={22} height={22} />
                    </span>

                    <span className="text-lg font-bold text-fg">{t("practice.title")}</span>
                    <span className="text-sm text-muted">{t("practice.description")}</span>

                    <ul className="flex flex-col gap-1.5 text-sm">
                        <ModeFeature included label={t("practice.features.ai")} />
                        <ModeFeature included label={t("practice.features.correctionPanel")} />
                        <ModeFeature included label={t("practice.features.noTimeLimit")} />
                    </ul>
                </button>

                <button
                    type="button"
                    disabled={isCreating}
                    onClick={() => createAttempt("MOCK_TEST")}
                    className="flex cursor-pointer flex-col items-start gap-2 rounded-xl border-2 border-border bg-bg p-5 text-left transition-colors hover:border-accent hover:bg-accent-bg/40 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <span className="flex size-11 items-center justify-center rounded-xl bg-highlight-bg text-highlight-fg">
                        <ClockIcon width={22} height={22} />
                    </span>

                    <span className="text-lg font-bold text-fg">{t("mockTest.title")}</span>
                    <span className="text-sm text-muted">{t("mockTest.description")}</span>

                    <ul className="flex flex-col gap-1.5 text-sm">
                        <ModeFeature included={false} label={t("mockTest.features.noAi")} />
                        <ModeFeature included label={t("mockTest.features.grading")} />
                        <ModeFeature included label={t("mockTest.features.timer")} />
                    </ul>
                </button>
            </div>
        </Modal>
    );
}