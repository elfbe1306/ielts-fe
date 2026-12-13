import { CorrectionType, CRITERIA, Criterion, CRITERION_STYLES } from "@/types/writing-criterion-type";
import { useEditorState, type Editor } from "@tiptap/react";
import { Segmented } from "antd";
import { useTranslations } from "next-intl";
import { useState } from "react";
import TextInput from "../form-input/TextInput";
import Button from "../Button";

const TYPES: CorrectionType[] = ["REPLACE", "DELETE", "INSERT", "COMMENT"];

type CorrectionMenuProps = {
    editor: Editor;
};

export default function CorrectionMenu({ editor } : CorrectionMenuProps) {
    const t = useTranslations("writing");
    const tCommon = useTranslations("common.actions");

    const [type, setType] = useState<CorrectionType>("REPLACE");
    const [criterion, setCriterion] = useState<Criterion>("GRA");
    const [text, setText] = useState<string>("");
    const [description, setDescription] = useState<string>("");

    const selection = useEditorState({
        editor,
        selector: ({ editor }) => {
            const { from, to } = editor.state.selection;
            return { from, to, text: editor.state.doc.textBetween(from, to, " ") };
        },
    });

    const needsText = type === "REPLACE" || type === "INSERT";
    const isComment = type === "COMMENT";

    const canSubmit = selection.from !== selection.to && (!needsText || text.trim() !== "") && (!isComment || description.trim() !== "");

    const handleTypeChange = (value: CorrectionType) => {
        setType(value);
        setText("");
    };

    const handleSubmit = () => {
        if (!canSubmit) return;

        editor
            .chain()
            .focus()
            .addCorrection(
                { from: selection.from, to: selection.to },
                {
                    id: crypto.randomUUID(),
                    type,
                    criterion,
                    text: needsText ? text.trim() : "",
                    description: description.trim(),
                }
            )
            .setTextSelection(selection.to)
            .run();

        setText("");
        setDescription("");
    };

    return (
        <div className="flex w-95 flex-col gap-2 p-2">
            <Segmented<CorrectionType>
                block
                value={type}
                onChange={handleTypeChange}
                options={TYPES.map((value) => ({ value, label: t(`common.correctionType.${value}`) }))}
            />

            <p className="line-clamp-2 wrap-break-word text-sm text-muted">
                {t("correctionMenu.selected")}: <span className="text-fg">“{selection.text}”</span>
            </p>

            {type === "REPLACE" && (
                <TextInput
                    size="sm"
                    label={t("correctionMenu.replaceWith")}
                    placeholder={t("correctionMenu.replacePlaceholder")}
                    value={text}
                    onChange={setText}
                />
            )}

            {type === "INSERT" && (
                <TextInput
                    size="sm"
                    label={t("correctionMenu.insertAfter")}
                    placeholder={t("correctionMenu.insertPlaceholder")}
                    value={text}
                    onChange={setText}
                />
            )}

            <div className="flex flex-col gap-1">
                <p className="text-sm font-medium text-fg">{t("correctionMenu.criterion")}</p>
                <div className="grid grid-cols-4 gap-1">
                    {CRITERIA.map((value) => {
                        const isActive = criterion === value;
                        const style = CRITERION_STYLES[value];

                        return (
                            <button
                                key={value}
                                type="button"
                                onClick={() => setCriterion(value)}
                                className={`cursor-pointer rounded-md py-1.5 text-sm transition-colors ${
                                    isActive ? style.active : `bg-bg text-muted inset-ring inset-ring-border ${style.hover}`
                                }`}
                            >
                                {value}
                            </button>
                        );
                    })}
                </div>
            </div>

            <TextInput
                size="sm"
                type="textarea"
                rows={3}
                label={isComment ? t("correctionMenu.comment") : t("correctionMenu.description")}
                placeholder={isComment ? t("correctionMenu.commentPlaceholder") : t("correctionMenu.descriptionPlaceholder")}
                value={description}
                onChange={setDescription}
            />

            <div className="flex justify-end">
                <Button
                    label={tCommon("add")}
                    type="button"
                    size="sm"
                    disabled={!canSubmit}
                    onClick={handleSubmit}
                />
            </div>
        </div>
    );
}