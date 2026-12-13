"use client";

import { useTranslations } from "next-intl";
import Modal from "./Modal";
import { useMemo, useState } from "react";
import Button from "../Button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAppMessage } from "@/contexts/message-context";
import { Course, UpdateCourseRequest } from "@/types/course-type";
import { courseApi } from "@/lib/api/courseApi";
import TextInput from "../form-input/TextInput";
import DateInput from "../form-input/DateInput";
import { courseKeys } from "@/lib/queries/courseQueries";

type UpdateCourseModalProps = {
    course: Course;
    isOpen: boolean;
    onClose: () => void;
}

type Errors = {
    name?: string;
    session?: string;
    minStudents?: string;
    maxStudents?: string;
    range?: string;
    startDate?: string;
}

export default function UpdateCourseModal({ course, isOpen, onClose } : UpdateCourseModalProps) {
    const t = useTranslations("courses");
    const tCommon = useTranslations("common.actions");
    const message = useAppMessage();
    const queryClient = useQueryClient();

    const [name, setName] = useState<string>(course.name);
    const [session, setSession] = useState<number | "">(course.totalSessions);
    const [minStudents, setMinStudents] = useState<number | "">(course.minStudents);
    const [maxStudents, setMaxStudents] = useState<number | "">(course.maxStudents);
    const [startDate, setStartDate] = useState<string>(course.startDate);

    const [errors, setErrors] = useState<Errors>({});

    const isDirty = useMemo(() => {
        return (
            name !== course.name ||
            session !== course.totalSessions ||
            minStudents !== course.minStudents ||
            maxStudents !== course.maxStudents ||
            startDate !== course.startDate
        );
    }, [name, session, minStudents, maxStudents, startDate, course]);

    const { mutate, isPending } = useMutation({
        mutationFn: (data: UpdateCourseRequest) => courseApi.update(course.id, data),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: courseKeys.detail(course.id), exact: true }),
                queryClient.invalidateQueries({ queryKey: courseKeys.lists() })
            ]);
            message.success(t("updateModal.updateSuccess"));
            onClose();
        },
        onError: (error) => {
            message.error(error.message);
        }
    });

    const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!isDirty) return;

        const newErrors: Errors = {};

        if (!name.trim()) newErrors.name = t("form.errors.nameRequired");
        if (session === "" || session <= 0) newErrors.session = t("form.errors.sessionRequired");
        if (minStudents === "" || minStudents < 0) newErrors.minStudents = t("form.errors.minStudentsRequired");
        if (maxStudents === "" || maxStudents <= 0) newErrors.maxStudents = t("form.errors.maxStudentsRequired");

        if (
            maxStudents !== "" &&
            !newErrors.maxStudents &&
            maxStudents < course.enrolledCount
        ) {
            newErrors.range = t("form.errors.maxStudentsBelowEnrolled", { count: course.enrolledCount });
        } else if (
            minStudents !== "" && maxStudents !== "" &&
            !newErrors.minStudents && !newErrors.maxStudents &&
            minStudents > maxStudents
        ) {
            newErrors.range = t("form.errors.rangeInvalid");
        }
        
        if (!startDate) newErrors.startDate = t("form.errors.startDateRequired");

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) return;

        const payload: UpdateCourseRequest = {};

        if (name !== course.name) payload.name = name;
        if (session !== course.totalSessions) payload.totalSessions = session as number;
        if (minStudents !== course.minStudents) payload.minStudents = minStudents as number;
        if (maxStudents !== course.maxStudents) payload.maxStudents = maxStudents as number;
        if (startDate !== course.startDate) payload.startDate = startDate;

        mutate(payload);
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={t("updateModal.title")}
            subtitle={t("updateModal.subtitle")}
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <TextInput
                    label={t("form.nameLabel")}
                    placeholder={t("form.namePlaceholder")}
                    value={name}
                    onChange={setName}
                    error={errors.name}
                />

                <TextInput
                    label={t("form.sessionLabel")}
                    placeholder={t("form.sessionPlaceholder")}
                    type="number"
                    value={session}
                    onChange={setSession}
                    error={errors.session}
                />

                <div className="flex flex-col gap-1.5">
                    <p className="text-sm font-medium text-fg">{t("form.rangeLabel")}</p>

                    <div className="flex items-center gap-2.5">
                        <TextInput
                            placeholder={t("form.minPlaceholder")}
                            type="number"
                            value={minStudents}
                            onChange={setMinStudents}
                            error={errors.minStudents}
                        />

                        <p className="text-muted">-</p>

                        <TextInput
                            placeholder={t("form.maxPlaceholder")}
                            type="number"
                            value={maxStudents}
                            onChange={setMaxStudents}
                            error={errors.maxStudents}
                        />

                        <p className="text-muted text-sm whitespace-nowrap">{t("form.rangeSuffix")}</p>
                    </div>

                    {errors.range && <p className="text-sm text-error">{errors.range}</p>}
                </div>

                <DateInput
                    label={t("form.dateLabel")}
                    value={startDate}
                    onChange={setStartDate}
                    error={errors.startDate}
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