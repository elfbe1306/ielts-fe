import { useTranslations } from "next-intl";

type AssignmentNoteProps = {
    note: string | null;
};

export default function AssignmentNote({ note }: AssignmentNoteProps) {
    const t = useTranslations("writingWorkspace.assignmentNote");

    const trimmedNote = note?.trim();

    return (
        <p className="whitespace-pre-line wrap-break-word text-sm">
            <span className="text-fg">{t("noteLabel")}: </span>
            <span className="text-muted">{trimmedNote || t("noNote")}</span>
        </p>
    );
}