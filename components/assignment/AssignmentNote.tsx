import { useTranslations } from "next-intl";

type AssignmentNoteProps = {
    note: string | null;
};

export default function AssignmentNote({ note }: AssignmentNoteProps) {
    const t = useTranslations("assignment.note");

    const trimmedNote = note?.trim();

    if (!trimmedNote) {
        return (
            <p className="text-sm">
                <span className="font-medium text-fg">{t("noteLabel")}: </span>
                <span className="text-muted">{t("noNote")}</span>
            </p>
        );
    }

    return (
        <div className="flex flex-col gap-1.5 text-sm">
            <p className="font-medium text-fg">{t("noteLabel")}: </p>
            <p className="whitespace-pre-line wrap-break-word text-muted">{trimmedNote}</p>
        </div>
    );
}