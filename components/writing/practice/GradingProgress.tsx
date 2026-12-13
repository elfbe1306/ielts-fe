import { WritingAttemptMode } from "@/types/writing-attempt-type";
import { Tag, Timeline } from "antd";
import { useTranslations } from "next-intl";
import Button from "../../Button";

const STEP_KEYS = ["submit", "grade", "save", "complete"] as const;
const LAST_STEP = STEP_KEYS.length - 1;

type StepState = "done" | "current" | "error" | "pending";

type GradingProgressProps = {
    mode: WritingAttemptMode | null;
    currentStep: number;
    isFailed?: boolean;
    onRetry?: () => void;
}

function getStepState(index: number, currentStep: number, isFailed: boolean): StepState {
    const isComplete = currentStep === LAST_STEP && !isFailed;

    if (isFailed && index === currentStep) {
        return "error";
    }

    if (isComplete || index < currentStep) {
        return "done";
    }

    if (index === currentStep) {
        return "current";
    }

    return "pending";
}

export default function GradingProgress({ mode, currentStep, isFailed = false, onRetry } : GradingProgressProps) {
    const t = useTranslations("writing");

    const isComplete = currentStep === LAST_STEP && !isFailed;

    let state: "running" | "complete" | "failed" = "running";
    if (isFailed) {
        state = "failed";
    } else if (isComplete) {
        state = "complete";
    }

    const items = STEP_KEYS.map((key, index) => {
        const stepState = getStepState(index, currentStep, isFailed);

        return {
            loading: stepState === "current",
            content: (
                <div className="flex flex-col gap-1">
                    <p className="">{t(`practice.gradingProgress.steps.${key}.title`)}</p>
                    <p className="text-sm text-muted">{t(`practice.gradingProgress.steps.${key}.description`)}</p>
                </div>
            )
        };
    });

    return (
        <div className="flex flex-col gap-9 rounded-2xl border border-border bg-bg px-10 py-10">
            <div className="flex flex-col items-center gap-2 text-center">
                <Tag
                    color={mode === "MOCK_TEST" ? "gold" : "blue"}
                    style={{ marginInlineEnd: 0, fontSize: 13 }}
                >
                    {t(`common.attemptMode.${mode ?? "PRACTICE"}`)}
                </Tag>
                <p className="text-2xl font-bold text-fg">{t(`practice.gradingProgress.${state}.title`)}</p>
                <p className="max-w-lg text-muted">{t(`practice.gradingProgress.${state}.subtitle`)}</p>
            </div>

            <Timeline orientation="horizontal" items={items} />

            {isFailed && onRetry && (
                <div className="flex justify-center">
                    <Button
                        label={t("practice.gradingProgress.failed.retry")}
                        type="button"
                        onClick={onRetry}
                    />
                </div>
            )}

            <p className="rounded-xl bg-surface px-5 py-3.5 text-center text-sm text-muted">
                {t("practice.gradingProgress.hint")}
            </p>
        </div>
    );
}