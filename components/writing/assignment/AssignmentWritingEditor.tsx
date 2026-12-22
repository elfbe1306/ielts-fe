import { Placeholder, Selection as BlurSelection } from "@tiptap/extensions";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Collaboration from "@tiptap/extension-collaboration";
import CollaborationCaret from "@tiptap/extension-collaboration-caret";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { Switch } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { CorrectionMark } from "../CorrectionMark";
import { BubbleMenu } from "@tiptap/react/menus";
import CorrectionMenu from "../CorrectionMenu";
import { SaveStatus } from "@/types/writing-attempt-type";
import PencilAiIcon from "../../icons/PencilAiIcon";
import Button from "../../Button";
import FileEditIcon from "../../icons/FileEditIcon";

const EDITOR_CLASS = [
    "flex-1 p-5 leading-relaxed text-fg outline-none",
    "selection:bg-highlight/40",
    "[&_p+p]:mt-2",
    "[&_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]",
    "[&_p.is-editor-empty:first-child::before]:text-muted/70",
    "[&_p.is-editor-empty:first-child::before]:pointer-events-none",
    "[&_p.is-editor-empty:first-child::before]:float-left",
    "[&_p.is-editor-empty:first-child::before]:h-0",
].join(" ");

const CARET_COLORS = ["#2563eb", "#db2777", "#16a34a", "#ea580c", "#7c3aed", "#0891b2", "#ca8a04", "#dc2626"];

function caretColorOf(userId: string): string {
    let sum = 0;
    for (const char of userId) {
        sum += char.charCodeAt(0);
    }
    return CARET_COLORS[sum % CARET_COLORS.length];
}

function countWords(text: string): number {
    const trimmed = text.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
}

type AssignmentWritingEditorProps = {
    provider: HocuspocusProvider;
    currentUser: { id: string; name: string };
    readOnly?: boolean;
    isCorrectionPanelOpen?: boolean;
    onToggleCorrectionPanel?: () => void;
    canCorrect?: boolean;
    isCorrectionMode?: boolean;
    onToggleCorrectionMode?: () => void;
    onEditorChange?: (editor: Editor | null) => void;
    onContentChange?: (content: string) => void;
    saveStatus?: SaveStatus | null;
    onFix?: () => void;
    isFixing?: boolean;
    onSubmit?: () => void;
    isSubmitting?: boolean;
}

export default function AssignmentWritingEditor({
    provider,
    currentUser,
    readOnly = false,
    isCorrectionPanelOpen = false,
    onToggleCorrectionPanel,
    canCorrect = false,
    isCorrectionMode = false,
    onToggleCorrectionMode,
    onEditorChange,
    onContentChange,
    saveStatus,
    onFix,
    isFixing = false,
    onSubmit,
    isSubmitting = false,
} : AssignmentWritingEditorProps) {
    const t = useTranslations("writing.editor");

    const [wordCount, setWordCount] = useState<number>(0);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                bold: false,
                italic: false,
                underline: false,
                strike: false,
                heading: false,
                blockquote: false,
                bulletList: false,
                orderedList: false,
                listItem: false,
                listKeymap: false,
                codeBlock: false,
                code: false,
                horizontalRule: false,
                link: false,
                undoRedo: false,
            }),
            Placeholder.configure({ placeholder: t("placeholder") }),
            BlurSelection.configure({ className: "bg-highlight/40" }),
            CorrectionMark,
            Collaboration.configure({ document: provider.document }),
            CollaborationCaret.configure({
                provider,
                user: { name: currentUser.name, color: caretColorOf(currentUser.id) },
            }),
        ],
        editable: !readOnly,
        onCreate: ({ editor }) => {
            setWordCount(countWords(editor.getText()));
        },
        onUpdate: ({ editor }) => {
            setWordCount(countWords(editor.getText()));
            onContentChange?.(JSON.stringify(editor.getJSON()));
        },
        immediatelyRender: false,
        enableInputRules: false,
        enablePasteRules: false,
        editorProps: {
            attributes: {
                class: readOnly ? `${EDITOR_CLASS} caret-transparent` : EDITOR_CLASS,
                spellcheck: "false",
            },
        },
    });

    useEffect(() => {
        if (!onEditorChange) return;
        onEditorChange(editor);
        return () => onEditorChange(null);
    }, [editor, onEditorChange]);

    return (
        <div className="flex h-full min-h-0 flex-col rounded-xl border border-border">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border px-5 py-2">
                {canCorrect && (
                    <div className="flex items-center gap-1.5">
                        <p className="whitespace-nowrap text-muted">{t("correctionMode")}</p>
                        <Switch
                            checked={isCorrectionMode}
                            onChange={onToggleCorrectionMode}
                            checkedChildren={t("on")}
                            unCheckedChildren={t("off")}
                        />
                    </div>
                )}

                {onToggleCorrectionPanel && (
                    <div className="flex items-center gap-1.5">
                        <p className="whitespace-nowrap text-muted">{t("correctionPanel")}</p>
                        <Switch
                            checked={isCorrectionPanelOpen}
                            onChange={onToggleCorrectionPanel}
                            checkedChildren={t("on")}
                            unCheckedChildren={t("off")}
                        />
                    </div>
                )}

                {!readOnly && (
                    <div className="ml-auto flex items-center gap-2">
                        {onFix && (
                            <Button
                                label={t("fix")}
                                type="button"
                                variant="tertiary"
                                size="sm"
                                icon={<PencilAiIcon width={16} height={16} />}
                                loading={isFixing}
                                onClick={onFix}
                            />
                        )}

                        <Button
                            label={t("submit")}
                            type="button"
                            size="sm"
                            icon={<FileEditIcon className="text-white" width={16} height={16} />}
                            loading={isSubmitting}
                            onClick={onSubmit}
                        />
                    </div>
                )}
            </div>

            {editor && canCorrect && isCorrectionMode && (
                <BubbleMenu
                    editor={editor}
                    options={{ placement: "bottom", offset: 8, flip: false, shift: { padding: 8 } }}
                    className="z-50"
                >
                    <div className="rounded-lg border border-border bg-bg shadow-lg">
                        <CorrectionMenu editor={editor} />
                    </div>
                </BubbleMenu>
            )}

            <EditorContent editor={editor} className="flex min-h-0 flex-1 flex-col overflow-y-auto" />

            <div className="flex items-center justify-end gap-3 border-t border-border px-5 py-2 text-sm">
                <p className="whitespace-nowrap text-muted">{t("wordCount", { count: wordCount })}</p>

                {saveStatus === "saving" && <p className="whitespace-nowrap text-accent">{t("saveStatus.saving")}</p>}
                {saveStatus === "saved" && <p className="whitespace-nowrap text-success">{t("saveStatus.saved")}</p>}
                {saveStatus === "error" && <p className="whitespace-nowrap text-error">{t("saveStatus.error")}</p>}
            </div>
        </div>
    );
}