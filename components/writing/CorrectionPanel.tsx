import { CRITERIA, CRITERION_FILTER_STYLES, CRITERION_STYLES, CriterionFilter } from "@/types/writing-criterion-type";
import { CorrectionPatch, CorrectionRange } from "@/types/writing-correction-type";
import { useEditorState, type Editor } from "@tiptap/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { collectCorrections, CorrectionMark, getActiveCorrectionId } from "./CorrectionMark";
import { Popconfirm } from "antd";
import TrashIcon from "../icons/TrashIcon";
import PencilIcon from "../icons/PencilIcon";
import Button from "../Button";
import CorrectionEditForm from "./CorrectionEditForm";

const FILTERS: CriterionFilter[] = ["ALL", ...CRITERIA];

type CorrectionItem = CorrectionRange & {
    index: number;
    original: string;
};

type CorrectionPanelProps = {
    editor: Editor | null;
    canEdit?: boolean;
    readOnly?: boolean;
};

export default function CorrectionPanel ({ editor, canEdit = false, readOnly = false } : CorrectionPanelProps) {
    const t = useTranslations("writing");
    const tCommon = useTranslations("common.actions");

    const [filter, setFilter] = useState<CriterionFilter>("ALL");
    const [editingId, setEditingId] = useState<string | null>(null);

    const cardRefs = useRef<Map<string, HTMLElement>>(new Map());

    const corrections: CorrectionItem[] = useEditorState({
        editor,
        selector: ({ editor }) => {
            if (!editor) return [];
            const { doc } = editor.state;

            return collectCorrections(doc, CorrectionMark.name).map((range, index) => ({
                ...range,
                index,
                original: doc.textBetween(range.from, range.to, " "),
            }));
        },
    }) ?? [];

    const activeCorrectionId = useEditorState({
        editor,
        selector: ({ editor }) => (editor ? getActiveCorrectionId(editor.state) : null),
    }) ?? null;

    const [prevActiveId, setPrevActiveId] = useState<string | null>(activeCorrectionId);
    if (activeCorrectionId !== prevActiveId) {
        setPrevActiveId(activeCorrectionId);

        const active = corrections.find((item) => item.attrs.id === activeCorrectionId);
        if (active && filter !== "ALL" && filter !== active.attrs.criterion) {
            setFilter("ALL");
        }
    }

    useEffect(() => {
        if (!activeCorrectionId) return;

        const card = cardRefs.current.get(activeCorrectionId);
        card?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, [activeCorrectionId]);

    const countOf = (item: CriterionFilter) => {
        if (item === "ALL") return corrections.length;
        return corrections.filter((c) => c.attrs.criterion === item).length;
    };

    const visible = filter === "ALL" ? corrections : corrections.filter((c) => c.attrs.criterion === filter);

    const handleRemove = (id: string) => {
        if (!editor) return;
        editor.commands.removeCorrection(id);
    };

    const handleApply = (id: string) => {
        if (!editor) return;
        editor.commands.applyCorrection(id);
    };

    const handleApplyAll = () => {
        if (!editor) return;
        [...visible].reverse().forEach((item) => editor.commands.applyCorrection(item.attrs.id));
    };

    const handleRemoveAll = () => {
        if (!editor) return;
        [...visible].reverse().forEach((item) => editor.commands.removeCorrection(item.attrs.id));
    };

    const handleUpdate = (id: string, patch: CorrectionPatch) => {
        if (!editor) return;
        editor.commands.updateCorrection(id, patch);
        setEditingId(null);
    };

    const renderContent = ({ attrs, original }: CorrectionItem) => {
        switch (attrs.type) {
            case "REPLACE":
                return (
                    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                        <span className="font-serif text-error line-through decoration-error">{original}</span>
                        <span className="text-muted">→</span>
                        <span className="rounded-md bg-success-bg px-1.5 py-0.5 font-serif text-success">{attrs.text}</span>
                    </p>
                );
            case "DELETE":
                return <p className="font-serif text-error line-through decoration-error">{original}</p>;
            case "INSERT":
                return (
                    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                        <span className="font-serif text-fg">“{original}”</span>
                        <span className="rounded-md bg-success-bg px-1.5 py-0.5 font-serif text-success">+ {attrs.text}</span>
                    </p>
                );
            case "COMMENT":
                return <p className="font-serif italic text-fg">“{original}”</p>;
        }
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-3">
            <p className="font-semibold text-fg">{t("correctionPanel.title")}</p>

            <div className="flex flex-wrap gap-1.5">
                {FILTERS.map((item) => {
                    const isActive = item === filter;
                    const style = CRITERION_FILTER_STYLES[item];

                    return (
                        <button
                            key={item}
                            type="button"
                            onClick={() => setFilter(item)}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                                isActive ? style.active : style.inactive
                            }`}
                        >
                            <span className={`size-2 rounded-full ${style.dot}`} />
                            {item === "ALL" ? t("correctionPanel.all") : item}
                            <span className="text-sm tabular-nums">{countOf(item)}</span>
                        </button>
                    );
                })}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                {visible.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted">{t("correctionPanel.empty")}</p>
                ) : (
                    <div className="flex flex-col gap-2">
                        {visible.map((item) => {
                            const style = CRITERION_STYLES[item.attrs.criterion];
                            const isEditing = editingId === item.attrs.id;
                            const isActiveCard = activeCorrectionId === item.attrs.id;

                            return (
                                <div
                                    key={item.attrs.id}
                                    ref={(element) => {
                                        if (element) {
                                            cardRefs.current.set(item.attrs.id, element);
                                        } else {
                                            cardRefs.current.delete(item.attrs.id);
                                        }
                                    }}
                                    className={`flex flex-col gap-2 rounded-xl bg-bg p-3 ${isActiveCard ? "border-accent border-2" : "border-border border"}`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex min-w-0 items-center gap-2">
                                            <span className={`flex size-6 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${style.badge}`}>
                                                {item.index + 1}
                                            </span>
                                            <span className={`shrink-0 rounded-md px-2 py-0.5 text-sm font-semibold ${style.active}`}>
                                                {item.attrs.criterion}
                                            </span>
                                            <span className="truncate text-sm text-muted">{t(`common.correctionType.${item.attrs.type}`)}</span>
                                        </div>

                                        {!isEditing && !readOnly && (
                                            <div className="flex shrink-0 items-center gap-1.5">
                                                {canEdit && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditingId(item.attrs.id)}
                                                        className="inline-flex h-7 w-7 flex-none cursor-pointer items-center justify-center rounded-md border border-border bg-bg text-muted transition-colors hover:border-accent hover:bg-accent-bg hover:text-accent"
                                                    >
                                                        <PencilIcon width={16} height={16} />
                                                    </button>
                                                )}

                                                <Popconfirm
                                                    title={t("correctionPanel.deletePopconfirm.title")}
                                                    description={t("correctionPanel.deletePopconfirm.subtitle")}
                                                    placement="bottomRight"
                                                    okText={tCommon("delete")}
                                                    cancelText={tCommon("cancel")}
                                                    okButtonProps={{ style: { cursor: "pointer" } }}
                                                    cancelButtonProps={{ style: { cursor: "pointer" } }}
                                                    onConfirm={() => handleRemove(item.attrs.id)}
                                                >
                                                    <button
                                                        type="button"
                                                        className="inline-flex h-7 w-7 flex-none cursor-pointer items-center justify-center rounded-md border border-border bg-bg text-muted transition-colors hover:border-error hover:bg-error-bg hover:text-error"
                                                    >
                                                        <TrashIcon width={16} height={16} />
                                                    </button>
                                                </Popconfirm>
                                            </div>
                                        )}
                                    </div>

                                    {isEditing ? (
                                        <CorrectionEditForm
                                            key={item.attrs.id}
                                            attrs={item.attrs}
                                            original={item.original}
                                            onSave={(patch) => handleUpdate(item.attrs.id, patch)}
                                            onCancel={() => setEditingId(null)}
                                        />
                                    ) : (
                                        <>
                                            <div className="text-sm">{renderContent(item)}</div>

                                            {item.attrs.description && (
                                                <p className="text-sm text-fg/80">{item.attrs.description}</p>
                                            )}

                                            {!readOnly && (
                                                <div className="mt-1 flex justify-end">
                                                    <Button
                                                        label={t("correctionPanel.apply")}
                                                        type="button"
                                                        variant="tertiary"
                                                        size="sm"
                                                        onClick={() => handleApply(item.attrs.id)}
                                                    />
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {!readOnly && visible.length > 0 && (
                <div className="flex items-center justify-end gap-1.5 border-t border-border pt-3">
                    <Popconfirm
                        title={t("correctionPanel.applyAllPopconfirm.title")}
                        description={t("correctionPanel.applyAllPopconfirm.subtitle", { count: visible.length })}
                        placement="topRight"
                        okText={t("correctionPanel.apply")}
                        cancelText={tCommon("cancel")}
                        okButtonProps={{ style: { cursor: "pointer" } }}
                        cancelButtonProps={{ style: { cursor: "pointer" } }}
                        onConfirm={handleApplyAll}
                    >
                        <span>
                            <Button label={t("correctionPanel.applyAll")} type="button" variant="tertiary" size="sm" />
                        </span>
                    </Popconfirm>

                    <Popconfirm
                        title={t("correctionPanel.deleteAllPopconfirm.title")}
                        description={t("correctionPanel.deleteAllPopconfirm.subtitle", { count: visible.length })}
                        placement="topRight"
                        okText={tCommon("delete")}
                        cancelText={tCommon("cancel")}
                        okButtonProps={{ style: { cursor: "pointer" } }}
                        cancelButtonProps={{ style: { cursor: "pointer" } }}
                        onConfirm={handleRemoveAll}
                    >
                        <span>
                            <Button label={t("correctionPanel.deleteAll")} type="button" variant="tertiary" size="sm" />
                        </span>
                    </Popconfirm>
                </div>
            )}
        </div>
    )
}