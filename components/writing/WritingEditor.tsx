import { Placeholder, Selection as BlurSelection } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Switch } from "antd";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { CorrectionMark } from "./CorrectionMark";
import { BubbleMenu } from "@tiptap/react/menus";
import CorrectionMenu from "../assignment/CorrectionMenu";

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

function countWords(text: string): number {
    const trimmed = text.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
}

type WritingEditorProps = {
    isCorrectionPanelOpen: boolean;
    onToggleCorrectionPanel: () => void;
    canCorrect?: boolean;
    isCorrectionMode?: boolean;
    onToggleCorrectionMode?: () => void;
    onEditorChange?: (editor: Editor | null) => void;
}

export default function WritingEditor({ isCorrectionPanelOpen, onToggleCorrectionPanel, canCorrect = false, isCorrectionMode = false, onToggleCorrectionMode, onEditorChange } : WritingEditorProps) {
    const t = useTranslations("writingWorkspace.writingEditor");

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
            }),
            Placeholder.configure({ placeholder: t("placeholder") }),
            BlurSelection.configure({ className: "bg-highlight/40" }),
            CorrectionMark,
        ],
        immediatelyRender: false,
        enableInputRules: false,
        enablePasteRules: false,
        editorProps: {
            attributes: {
                class: EDITOR_CLASS,
                spellcheck: "false",
            },
        },
    });

    useEffect(() => {
        if (!onEditorChange) return;
        onEditorChange(editor);
        return () => onEditorChange(null);
    }, [editor, onEditorChange]);

    const wordCount = useEditorState({
        editor,
        selector: ({ editor }) => countWords(editor?.getText() ?? ""),
    }) ?? 0;

    return (
        <div className="flex min-h-180 flex-1 flex-col rounded-xl border border-border">
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-2">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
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

                    <div className="flex items-center gap-1.5">
                        <p className="whitespace-nowrap text-muted">{t("correctionPanel")}</p>
                        <Switch
                            checked={isCorrectionPanelOpen}
                            onChange={onToggleCorrectionPanel}
                            checkedChildren={t("on")}
                            unCheckedChildren={t("off")}
                        />
                    </div>
                </div>

                <p className="whitespace-nowrap text-sm text-muted">{t("wordCount", { count: wordCount })}</p>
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

            <EditorContent editor={editor} className="flex flex-1 flex-col" />
        </div>
    );
}