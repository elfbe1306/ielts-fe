import { useTranslations } from "next-intl";
import Modal from "./Modal";
import { Image, Tag } from "antd";
import Button from "../Button";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAppMessage } from "@/contexts/message-context";
import { formatTime } from "@/lib/utils";
import { UpdateWritingAssignmentRequest, WritingAssignment } from "@/types/writing-assignment-type";
import { writingAssignmentApi } from "@/lib/api/writingAssignmentApi";
import { QUESTION_TYPE_LABELS, TASK_TYPE_COLORS, TASK_TYPE_LABELS } from "@/types/writing-question-type";
import { weekSectionKeys } from "@/lib/queries/weekSectionQueries";
import DateInput from "../form-input/DateInput";
import TimeInput from "../form-input/TimeInput";
import TextInput from "../form-input/TextInput";
import SwitchInput from "../form-input/SwitchInput";
import AlignLeftIcon from "../icons/AlignLeftIcon";

const THUMB_SIZE = 64;

type UpdateWritingAssignmentModalProps = {
    courseId: string;
    isOpen: boolean;
    onClose: () => void;
    assignment: WritingAssignment;
}

type Errors = {
    dueDateError?: string;
    dueTimeError?: string;
}

export default function UpdateWritingAssignmentModal({ courseId, assignment, isOpen, onClose } : UpdateWritingAssignmentModalProps) {
    const t = useTranslations("courses.writingAssignment");
    const tCommon = useTranslations("common.actions");
    const message = useAppMessage();
    const queryClient = useQueryClient();

    const question = assignment.writingQuestion;
    const initialDueTime = formatTime(assignment.dueTime);
    const initialDescription = (assignment.description ?? "").trim();

    const [dueDate, setDueDate] = useState<string>(assignment.dueDate);
    const [dueTime, setDueTime] = useState<string>(initialDueTime);
    const [description, setDescription] = useState<string>(assignment.description ?? "");
    const [allowAi, setAllowAi] = useState<boolean>(assignment.allowAi);
    const [allowLateSubmission, setAllowLateSubmission] = useState<boolean>(assignment.allowLateSubmission);

    const [errors, setErrors] = useState<Errors>({});

    const isDueDateDirty = dueDate !== assignment.dueDate;
    const isDueTimeDirty = dueTime !== initialDueTime;
    const isDescriptionDirty = description.trim() !== initialDescription;
    const isAllowAiDirty = allowAi !== assignment.allowAi;
    const isAllowLateSubmissionDirty = allowLateSubmission !== assignment.allowLateSubmission;
    const isDirty = isDueDateDirty || isDueTimeDirty || isDescriptionDirty || isAllowAiDirty || isAllowLateSubmissionDirty;

    const handleClose = () => {
        setDueDate(assignment.dueDate);
        setDueTime(initialDueTime);
        setDescription(assignment.description ?? "");
        setAllowAi(assignment.allowAi);
        setAllowLateSubmission(assignment.allowLateSubmission);
        setErrors({});
        onClose();
    }

    const { mutate, isPending } = useMutation({
        mutationFn: (data: UpdateWritingAssignmentRequest) => writingAssignmentApi.update(courseId, assignment.id, data),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: weekSectionKeys.list(courseId) });
            message.success(t("updateModal.updateSuccess"));
            setErrors({});
            onClose();
        },
        onError: (error) => {
            message.error(error.message);
        }
    })

    const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!isDirty) return;

        const newErrors: Errors = {};

        if (!dueDate) newErrors.dueDateError = t("form.errors.dueDateRequired");
        if (!dueTime) newErrors.dueTimeError = t("form.errors.dueTimeRequired");

        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) return;

        const payload: UpdateWritingAssignmentRequest = {};

        if (isDueDateDirty) payload.dueDate = dueDate;
        if (isDueTimeDirty) payload.dueTime = dueTime;
        if (isDescriptionDirty) payload.description = description.trim();
        if (isAllowAiDirty) payload.allowAi = allowAi;
        if (isAllowLateSubmissionDirty) payload.allowLateSubmission = allowLateSubmission;

        mutate(payload);
    }

    return (
        <Modal
            title={t("updateModal.title")}
            subtitle={t("updateModal.subtitle")}
            isOpen={isOpen}
            onClose={handleClose}
            size="2xl"
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div className="flex min-w-0 items-start gap-3 rounded-lg border border-border p-3">
                    <div
                        className="shrink-0"
                        style={{ width: THUMB_SIZE, height: THUMB_SIZE }}
                    >
                        {question.imageUrl ? (
                            <Image
                                src={question.imageUrl}
                                alt={question.title}
                                width={THUMB_SIZE}
                                height={THUMB_SIZE}
                                style={{ objectFit: "cover", borderRadius: 10, border: "1px solid var(--color-border)" }}
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center rounded-[10px] border border-border bg-surface text-muted">
                                <AlignLeftIcon width={22} height={22} />
                            </div>
                        )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <p className="text-sm font-medium text-fg">{question.title}</p>
                        <p className="max-h-32 overflow-y-auto whitespace-pre-line text-sm text-muted">
                            {question.prompt}
                        </p>
                        <div className="mt-1 flex items-center gap-1.5">
                            <Tag variant="filled" color={TASK_TYPE_COLORS[question.taskType]} style={{ marginInlineEnd: 0, fontSize: 14 }}>
                                {TASK_TYPE_LABELS[question.taskType]}
                            </Tag>
                            <Tag variant="filled" style={{ marginInlineEnd: 0, fontSize: 14 }}>
                                {QUESTION_TYPE_LABELS[question.questionType]}
                            </Tag>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <DateInput
                        label={t("form.dueDateLabel")}
                        value={dueDate}
                        onChange={setDueDate}
                        error={errors.dueDateError}
                    />

                    <TimeInput
                        label={t("form.dueTimeLabel")}
                        value={dueTime}
                        onChange={setDueTime}
                        error={errors.dueTimeError}
                    />
                </div>

                <div className="flex flex-col divide-y divide-border rounded-xl border border-border">
                    <SwitchInput
                        label={t("form.allowAiLabel")}
                        description={t("form.allowAiDescription")}
                        checked={allowAi}
                        onChange={setAllowAi}
                    />
                    <SwitchInput
                        label={t("form.allowLateSubmissionLabel")}
                        description={t("form.allowLateSubmissionDescription")}
                        checked={allowLateSubmission}
                        onChange={setAllowLateSubmission}
                    />
                </div>

                <TextInput
                    label={t("form.descriptionLabel")}
                    placeholder={t("form.descriptionPlaceholder")}
                    value={description}
                    onChange={setDescription}
                    type="textarea"
                    maxLength={1500}
                    rows={6}
                />

                <div className="flex justify-end">
                    <Button
                        label={tCommon("update")}
                        type="submit"
                        loading={isPending}
                        disabled={!isDirty}
                    />
                </div>
            </form>
        </Modal>
    )
}