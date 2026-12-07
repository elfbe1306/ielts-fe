import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { CorrectionMark } from "@/components/writing/CorrectionMark";
import { applyAiCorrections, buildTextIndex } from "./ai-correction";
import { AiCorrection } from "@/types/writing-correction-type";

function createHiddenEditor(content : string) {
    return new Editor({
        element: document.createElement("div"),
        extensions: [StarterKit, CorrectionMark],
        content: JSON.parse(content)
    });
}

export function getEssayText(originalContent: string) : string {
    const editor = createHiddenEditor(originalContent);

    try {
        return buildTextIndex(editor.state.doc).text;
    } finally {
        editor.destroy();
    }
}

export function buildGradedContent(originalContent: string, corrections: AiCorrection[]) : string {
    const editor = createHiddenEditor(originalContent);

    try {
        applyAiCorrections(editor, corrections);
        return JSON.stringify(editor.getJSON());
    } finally {
        editor.destroy();
    }
}