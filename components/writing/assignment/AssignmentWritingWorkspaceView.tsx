import { WritingAssignment } from "@/types/writing-assignment-type";
import { SaveStatus, WritingAttempt } from "@/types/writing-attempt-type";
import { Splitter } from "antd";
import { useEffect, useState } from "react";
import { HocuspocusProvider } from "@hocuspocus/provider";
import { useEditorState, type Editor } from "@tiptap/react";
import WritingQuestionPanel from "../WritingQuestionPanel";
import CorrectionPanel from "../CorrectionPanel";
import { getActiveCorrectionId } from "../CorrectionMark";
import { useAiCorrections } from "@/hooks/useAiCorrections";
import AssignmentNote from "@/components/assignment/AssignmentNote";
import AssignmentWritingEditor from "./AssignmentWritingEditor";
import { useAuth } from "@/hooks/useAuth";

const COLLAB_URL = process.env.NEXT_PUBLIC_COLLAB_URL ?? "ws://localhost:1234";

type PanelSize = number | string;

const SIZES_TWO_PANELS: PanelSize[] = ["40%", "60%"];
const SIZES_THREE_PANELS: PanelSize[] = ["25%", "50%", "25%"];

type AssignmentWritingWorkspaceViewProps = {
    assignment: WritingAssignment;
    attempt: WritingAttempt;
    canCorrect: boolean;
    readOnly: boolean;
};

export default function AssignmentWritingWorkspaceView({ assignment, attempt, canCorrect, readOnly } : AssignmentWritingWorkspaceViewProps) {
    const canUseAi = assignment.allowAi;

    const { user } = useAuth();

    const [provider, setProvider] = useState<HocuspocusProvider | null>(null);
    const [unsyncedChanges, setUnsyncedChanges] = useState<number>(0);
    const [isConnected, setIsConnected] = useState<boolean>(false);
    const [editor, setEditor] = useState<Editor | null>(null);
    const [showCorrectionPanel, setShowCorrectionPanel] = useState<boolean>(false);
    const [sizes, setSizes] = useState<PanelSize[]>(SIZES_TWO_PANELS);
    const [isCorrectionMode, setIsCorrectionMode] = useState<boolean>(false);

    useEffect(() => {
        let active = true;

        const newProvider = new HocuspocusProvider({
            url: COLLAB_URL,
            name: `writing-attempt:${attempt.id}`,
            onSynced: () => {
                if (active) {
                    setProvider(newProvider);
                }
            },
            onUnsyncedChanges: ({ number }) => {
                if (active) {
                    setUnsyncedChanges(number);
                }
            },
            onStatus: ({ status }) => {
                if (active) {
                    setIsConnected(status === "connected");
                }
            },
        });

        return () => {
            active = false;
            newProvider.destroy();
        };
    }, [attempt.id]);

    let saveStatus: SaveStatus | null;
    if (readOnly) {
        saveStatus = null;
    } else if (unsyncedChanges === 0) {
        saveStatus = "saved";
    } else if (isConnected) {
        saveStatus = "saving";
    } else {
        saveStatus = "error";
    }

    const openCorrectionPanel = () => {
        if (!canUseAi || showCorrectionPanel) return;
        setShowCorrectionPanel(true);
        setSizes(SIZES_THREE_PANELS);
    };

    const handleToggleCorrectionPanel = () => {
        if (showCorrectionPanel) {
            setShowCorrectionPanel(false);
            setSizes(SIZES_TWO_PANELS);
        } else {
            openCorrectionPanel();
        }
    };

    const handleToggleCorrectionMode = () => {
        setIsCorrectionMode(!isCorrectionMode);
    };

    const activeCorrectionId = useEditorState({
        editor,
        selector: ({ editor }) => (editor ? getActiveCorrectionId(editor.state) : null),
    }) ?? null;

    const [prevActiveId, setPrevActiveId] = useState<string | null>(null);
    if (activeCorrectionId !== prevActiveId) {
        setPrevActiveId(activeCorrectionId);

        if (activeCorrectionId) {
            openCorrectionPanel();
        }
    }

    const { generate: generateCorrections, isGenerating } = useAiCorrections({
        editor,
        writingQuestionId: attempt.writingQuestionId,
        onApplied: openCorrectionPanel,
        provider,
    });

    return (
        <Splitter className="h-[calc(100vh-10rem)] min-h-144 rounded-2xl border border-border bg-bg" onResize={setSizes}>
            <Splitter.Panel size={sizes[0]} min="20%" max="50%">
                <div className="p-6">
                    <WritingQuestionPanel question={assignment.writingQuestion} />

                    <div className="mt-5 border-t border-border pt-4">
                        <AssignmentNote note={assignment.description} />
                    </div>
                </div>
            </Splitter.Panel>

            <Splitter.Panel size={sizes[1]} min="30%">
                <div className="h-full p-6">
                    {provider && user ? (
                        <AssignmentWritingEditor
                            provider={provider}
                            currentUser={{ id: user.id, name: user.fullName }}
                            readOnly={readOnly}
                            isCorrectionPanelOpen={showCorrectionPanel}
                            onToggleCorrectionPanel={canUseAi ? handleToggleCorrectionPanel : undefined}
                            canCorrect={canCorrect}
                            isCorrectionMode={isCorrectionMode}
                            onToggleCorrectionMode={handleToggleCorrectionMode}
                            onEditorChange={setEditor}
                            saveStatus={saveStatus}
                            onFix={canUseAi ? generateCorrections : undefined}
                            isFixing={isGenerating}
                        />
                    ) : (
                        <div className="h-full animate-pulse rounded-xl border border-border bg-surface" />
                    )}
                </div>
            </Splitter.Panel>

            {canUseAi && showCorrectionPanel && (
                <Splitter.Panel size={sizes[2]} min="20%" max="40%">
                    <div className="relative h-full">
                        <div className="absolute inset-0 flex flex-col p-6">
                            <CorrectionPanel editor={editor} />
                        </div>
                    </div>
                </Splitter.Panel>
            )}
        </Splitter>
    );
}