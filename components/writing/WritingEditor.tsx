"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Switch } from "antd";
import { useTranslations } from "next-intl";

function countWords(text: string): number {
    const trimmed = text.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
}

type WritingEditorProps = {
    isCorrectionPanelOpen: boolean;
    onToggleCorrectionPanel: () => void;
}

export default function WritingEditor({ isCorrectionPanelOpen, onToggleCorrectionPanel } : WritingEditorProps) {
    const t = useTranslations("writingWorkspace.writingEditor");

    const editor = useEditor({
        extensions: [StarterKit],
        immediatelyRender: false,
        enableInputRules: false,
        enablePasteRules: false,
        editorProps: {
            attributes: {
                class: "flex-1 p-5 leading-relaxed text-fg outline-none",
                spellcheck: "false",
            },
        },
    });

    const wordCount = useEditorState({
        editor,
        selector: ({ editor }) => countWords(editor?.getText() ?? ""),
    }) ?? 0;

    return (
        <div className="flex min-h-180 flex-1 flex-col rounded-xl border border-border">
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-2">
                <div className="flex items-center gap-1.5">
                    <p className="whitespace-nowrap text-muted">{t("correctionPanel")}</p>
                    <Switch
                        checked={isCorrectionPanelOpen}
                        onChange={onToggleCorrectionPanel}
                        checkedChildren={t("on")}
                        unCheckedChildren={t("off")}
                    />
                </div>

                <p className="whitespace-nowrap text-sm text-muted">{t("wordCount", { count: wordCount })}</p>
            </div>

            <EditorContent editor={editor} className="flex flex-1 flex-col" />
        </div>
    );
}