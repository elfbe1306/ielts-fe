import { CorrectionAttrs, CorrectionRange } from "@/types/writing-correction-type";
import { CorrectionType } from "@/types/writing-criterion-type";
import { Mark, mergeAttributes } from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";

declare module "@tiptap/core" {
    interface Commands<ReturnType> {
        correction: {
            addCorrection: (range: { from: number; to: number }, attrs: CorrectionAttrs) => ReturnType;
            removeCorrection: (id: string) => ReturnType;
            applyCorrection: (id: string) => ReturnType;
            updateCorrection: (
                id: string,
                patch: Pick<CorrectionAttrs, "criterion" | "text" | "description">
            ) => ReturnType;
        };
    }
}

const MARK_CLASS: Record<CorrectionType, string> = {
    REPLACE: "text-error line-through decoration-error",
    DELETE: "text-error line-through decoration-error",
    INSERT: "",
    COMMENT: "rounded-sm bg-yellow-300/40 underline decoration-2 decoration-highlight underline-offset-4",
};

export function collectCorrections(doc: ProseMirrorNode, markName: string): CorrectionRange[] {
    const ranges = new Map<string, CorrectionRange>();

    doc.descendants((node, pos) => {
        if (!node.isText) return;

        for (const mark of node.marks) {
            if (mark.type.name !== markName) continue;

            const attrs = mark.attrs as CorrectionAttrs;
            const end = pos + node.nodeSize;
            const existing = ranges.get(attrs.id);

            if (existing) {
                existing.from = Math.min(existing.from, pos);
                existing.to = Math.max(existing.to, end);
            } else {
                ranges.set(attrs.id, { from: pos, to: end, attrs });
            }
        }
    });

    return [...ranges.values()].sort((a, b) => a.from - b.from || a.to - b.to);
}

export const CorrectionMark = Mark.create({
    name: "correction",

    inclusive: false,

    excludes: "",

    addAttributes() {
        return {
            id: {
                default: null,
                parseHTML: (element: HTMLElement) => element.getAttribute("data-id"),
                renderHTML: (attributes: Record<string, unknown>) => ({ "data-id": attributes.id }),
            },
            type: {
                default: "COMMENT",
                parseHTML: (element: HTMLElement) => element.getAttribute("data-type") ?? "COMMENT",
                renderHTML: (attributes: Record<string, unknown>) => ({ "data-type": attributes.type }),
            },
            criterion: {
                default: "GRA",
                parseHTML: (element: HTMLElement) => element.getAttribute("data-criterion") ?? "GRA",
                renderHTML: (attributes: Record<string, unknown>) => ({ "data-criterion": attributes.criterion }),
            },
            text: {
                default: "",
                parseHTML: (element: HTMLElement) => element.getAttribute("data-text") ?? "",
                renderHTML: (attributes: Record<string, unknown>) => ({ "data-text": attributes.text }),
            },
            description: {
                default: "",
                parseHTML: (element: HTMLElement) => element.getAttribute("data-description") ?? "",
                renderHTML: (attributes: Record<string, unknown>) => ({ "data-description": attributes.description }),
            },
        };
    },

    parseHTML() {
        return [{ tag: "span[data-correction]" }];
    },

    renderHTML({ mark, HTMLAttributes }) {
        const type = mark.attrs.type as CorrectionType;

        return [
            "span",
            mergeAttributes(HTMLAttributes, {
                "data-correction": "",
                class: MARK_CLASS[type] ?? "",
            }),
            0,
        ];
    },

    addCommands() {
        return {
            addCorrection: (range, attrs) => ({ tr, dispatch }) => {
                if (range.from >= range.to) return false;

                if (dispatch) {
                    tr.addMark(range.from, range.to, this.type.create(attrs));
                }

                return true;
            },

            removeCorrection: (id) => ({ tr, dispatch }) => {
                const range = collectCorrections(tr.doc, this.name).find((item) => item.attrs.id === id);
                if (!range) return false;

                if (dispatch) {
                    tr.removeMark(range.from, range.to, this.type.create(range.attrs));
                }

                return true;
            },
        };
    },
});