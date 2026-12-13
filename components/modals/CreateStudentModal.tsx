"use client";

import { useTranslations } from "next-intl";
import Modal from "./Modal";
import { useAppMessage } from "@/contexts/message-context";
import { useState } from "react";
import Button from "../Button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CreateStudentRequest } from "@/types/student-type";
import { studentApi } from "@/lib/api/studentApi";
import TextInput from "../form-input/TextInput";
import { studentKeys } from "@/lib/queries/studentQueries";
import { useCommonActions } from "@/hooks/useCommonActions";

type CreateStudentModalProps = {
    isOpen: boolean;
    onClose: () => void;
}

type Errors = {
    fullName?: string;
    email?: string;
    phoneNumber?: string;
};

export default function CreateStudentModal({ isOpen, onClose } : CreateStudentModalProps) {
    const t = useTranslations("students");
    const tCommon = useCommonActions();
    const message = useAppMessage();
    const queryClient = useQueryClient();

    const [fullName, setFullName] = useState<string>("");
    const [email, setEmail] = useState<string>("");
    const [phoneNumber, setPhoneNumber] = useState<string>("");

    const [errors, setErrors] = useState<Errors>({});

    const { mutate, isPending } = useMutation({
        mutationFn: (data: CreateStudentRequest) => studentApi.createStudentAccount(data),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: studentKeys.lists() });
            message.success(t("createModal.createSuccess"));
            onClose();
        },
        onError: (error) => {
            message.error(error.message);
        }
    })

    const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        const newErrors: Errors = {};

        if (!fullName.trim()) {
            newErrors.fullName = t("form.errors.fullNameRequired");
        }

        if (!email.trim()) {
            newErrors.email = t("form.errors.emailRequired");
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
            return;
        }

        mutate({ fullName, email, phoneNumber });
    }

    return (
        <Modal
            title={t("createModal.title")}
            subtitle={t("createModal.subtitle")}
            isOpen={isOpen}
            onClose={onClose}
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <TextInput
                    label={t("form.fullNameLabel")}
                    placeholder={t("form.fullNamePlaceholder")}
                    value={fullName}
                    onChange={setFullName}
                    error={errors.fullName}
                />

                <TextInput
                    type={"email"}
                    label={t("form.emailLabel")}
                    placeholder={t("form.emailPlaceholder")}
                    value={email}
                    onChange={setEmail}
                    error={errors.email}
                />

                <TextInput
                    label={t("form.phoneLabel")}
                    placeholder={t("form.phonePlaceholder")}
                    value={phoneNumber}
                    onChange={setPhoneNumber}
                    error={errors.phoneNumber}
                />

                <div className="flex justify-end">
                    <Button
                        label={tCommon("create")}
                        type="submit"
                        loading={isPending}
                    />
                </div>
            </form>
        </Modal>
    )
}