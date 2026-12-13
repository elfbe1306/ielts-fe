"use client";

import Modal from "./Modal";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Upload, UploadFile, UploadProps } from "antd";
import Dragger from "antd/es/upload/Dragger";
import Button from "../Button";
import { useAppMessage } from "@/contexts/message-context";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { QUESTION_TYPE_LABELS, QUESTION_TYPES_BY_TASK, TASK_TYPE_LABELS, TASK_TYPES, UpdateWritingQuestionRequest, WritingQuestion, WritingQuestionType, WritingTaskType } from "@/types/writing-question-type";
import SelectInput, { SelectOption } from "../form-input/SelectInput";
import { writingQuestionApi } from "@/lib/api/writingQuestionApi";
import { writingQuestionKeys } from "@/lib/queries/writingQuestionQueries";
import TextInput from "../form-input/TextInput";
import FileUploadIcon from "../icons/FileUploadIcon";
import { useCommonActions } from "@/hooks/useCommonActions";

const PROMPT_MAX_LENGTH = 1500;
const MAX_IMAGE_SIZE_MB = 5;
const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

type UpdateWritingQuestionModalProps = {
    question: WritingQuestion
    isOpen: boolean;
    onClose: () => void;
}

type Errors = {
    title?: string;
    prompt?: string;
    image?: string;
}

const toInitialFileList = (question: WritingQuestion): UploadFile[] =>
    question.imageUrl
        ? [{ uid: "-1", name: "current-image", status: "done", url: question.imageUrl }]
        : [];

export default function UpdateWritingQuestionModal({ question, isOpen, onClose } : UpdateWritingQuestionModalProps) {
    const t = useTranslations("questionBank.writing");
    const tCommon = useCommonActions();
    const message = useAppMessage();
    const queryClient = useQueryClient();

    const [title, setTitle] = useState<string>(question.title);
    const [prompt, setPrompt] = useState<string>(question.prompt);
    const [taskType, setTaskType] = useState<WritingTaskType>(question.taskType);
    const [questionType, setQuestionType] = useState<WritingQuestionType>(question.questionType);
    const [fileList, setFileList] = useState<UploadFile[]>(() => toInitialFileList(question));

    const [errors, setErrors] = useState<Errors>({});

    const TASK_TYPE_OPTIONS: SelectOption<WritingTaskType>[] = TASK_TYPES.map((value) => ({
        value,
        label: TASK_TYPE_LABELS[value],
    }));

    const QUESTION_TYPE_OPTIONS: SelectOption<WritingQuestionType>[] = QUESTION_TYPES_BY_TASK[taskType].map((value) => ({
        value,
        label: QUESTION_TYPE_LABELS[value],
    }));

    const handleTaskTypeChange = (value: WritingTaskType) => {
        setTaskType(value);
        setQuestionType(value === question.taskType ? question.questionType : QUESTION_TYPES_BY_TASK[value][0]);
    };

    const uploadProps: UploadProps = {
        name: "image",
        accept: ACCEPTED_IMAGE_TYPES.join(","),
        multiple: false,
        maxCount: 1,
        fileList,
        beforeUpload: (file) => {
            if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
                setErrors((prev) => ({ ...prev, image: t("form.errors.imageType") }));
                return Upload.LIST_IGNORE;
            }
            if (file.size / 1024 / 1024 > MAX_IMAGE_SIZE_MB) {
                setErrors((prev) => ({ ...prev, image: t("form.errors.imageSize", { size: MAX_IMAGE_SIZE_MB }) }));
                return Upload.LIST_IGNORE;
            }
            setErrors((prev) => ({ ...prev, image: undefined }));
            return false;
        },
        onChange: ({ fileList: next }) => setFileList(next),
        onRemove: () => {
            setFileList([]);
            setErrors((prev) => ({ ...prev, image: undefined }));
        },
        listType: "picture",
    }

    const buildPayload = (): UpdateWritingQuestionRequest => {
        const payload: UpdateWritingQuestionRequest = {};

        if (title !== question.title) payload.title = title;
        if (prompt !== question.prompt) payload.prompt = prompt;
        if (taskType !== question.taskType) payload.taskType = taskType;
        if (questionType !== question.questionType) payload.questionType = questionType;

        const newImage = fileList[0]?.originFileObj as File | undefined;
        if (newImage) {
            payload.image = newImage;
        } else if (question.imageUrl && fileList.length === 0) {
            payload.removeImage = true;
        }

        return payload;
    };

    const isDirty = Object.keys(buildPayload()).length > 0;

    const { mutate, isPending } = useMutation({
        mutationFn: (payload: UpdateWritingQuestionRequest) => writingQuestionApi.update(question.id, payload),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: writingQuestionKeys.lists() });
            message.success(t("updateModal.updateSuccess"));
            onClose();
        },
        onError: (error) => {
            message.error(error.message);
        },
    });

    const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!isDirty) return;

        const newErrors: Errors = {};

        if (!title.trim()) newErrors.title = t("form.errors.titleRequired");
        if (!prompt.trim()) newErrors.prompt = t("form.errors.promptRequired");

        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) return;

        mutate(buildPayload());
    }

    return (
        <Modal
            title={t("updateModal.title")}
            subtitle={t("updateModal.subtitle")}
            isOpen={isOpen}
            onClose={onClose}
            size="2xl"
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <TextInput
                    label={t("form.titleLabel")}
                    placeholder={t("form.titlePlaceholder")}
                    value={title}
                    onChange={setTitle}
                    error={errors.title}
                />

                <TextInput
                    type="textarea"
                    label={t("form.promptLabel")}
                    placeholder={t("form.promptPlaceholder")}
                    value={prompt}
                    onChange={setPrompt}
                    maxLength={PROMPT_MAX_LENGTH}
                    rows={6}
                    rightSlot={
                        <span className="text-sm text-muted">
                            {prompt.length} / {PROMPT_MAX_LENGTH}
                        </span>
                    }
                    error={errors.prompt}
                />

                <div className="grid grid-cols-2 gap-3">
                    <SelectInput
                        label={t("form.taskTypeLabel")}
                        options={TASK_TYPE_OPTIONS}
                        value={taskType}
                        onChange={handleTaskTypeChange}
                    />

                    <SelectInput
                        label={t("form.questionTypeLabel")}
                        options={QUESTION_TYPE_OPTIONS}
                        value={questionType}
                        onChange={setQuestionType}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <p className="text-sm font-medium text-fg">{t("form.uploadLabel")}</p>

                    <Dragger {...uploadProps}>
                        <div className="flex flex-col items-center justify-center gap-1.5">
                            <FileUploadIcon width={32} height={32} className="text-accent"/>
                            <p className="text-sm">{t("form.uploadText")}</p>
                            <p className="text-muted text-sm">{t("form.uploadHint", { size: MAX_IMAGE_SIZE_MB })}</p>
                        </div>
                    </Dragger>

                    {errors.image && <p className="text-sm text-error">{errors.image}</p>}
                </div>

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