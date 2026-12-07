// "use client";

// import AssignmentNote from "@/components/assignment/AssignmentNote";
// import CorrectionPanel from "@/components/writing/CorrectionPanel";
// import WritingEditor from "@/components/writing/WritingEditor";
// import WritingQuestionPanel from "@/components/writing/WritingQuestionPanel";
// import { myMembershipQueries } from "@/lib/queries/courseMemberQueries";
// import { writingAssignmentQueries } from "@/lib/queries/writingAssignmentQueries";
// import { useAiCorrections } from "@/hooks/useAiCorrections";
// import { useQuery } from "@tanstack/react-query";
// import { Splitter } from "antd";
// import { useParams } from "next/navigation";
// import { useState } from "react";
// import type { Editor } from "@tiptap/react";

// type PanelSize = number | string;

// const SIZES_TWO_PANELS: PanelSize[] = ["40%", "60%"];
// const SIZES_THREE_PANELS: PanelSize[] = ["25%", "50%", "25%"];

// export default function WritingAssignmentPage() {
//     const { courseId, assignmentId } = useParams<{ courseId: string; assignmentId: string }>();

//     const [editor, setEditor] = useState<Editor | null>(null);
//     const [showCorrectionPanel, setShowCorrectionPanel] = useState<boolean>(false);
//     const [sizes, setSizes] = useState<PanelSize[]>(SIZES_TWO_PANELS);
//     const [isCorrectionMode, setIsCorrectionMode] = useState<boolean>(false);

//     const assignmentQuery = useQuery(writingAssignmentQueries.detail(courseId, assignmentId));
//     const membershipQuery = useQuery(myMembershipQueries.detail(courseId));

//     const assignment = assignmentQuery.data;
//     const membership = membershipQuery.data;

//     const isLoading = assignmentQuery.isLoading || membershipQuery.isLoading;
//     const error = assignmentQuery.error ?? membershipQuery.error;

//     const isStaff = membership?.role === "TEACHER" || membership?.role === "ASSISTANT";

//     const openCorrectionPanel = () => {
//         if (showCorrectionPanel) return;
//         setShowCorrectionPanel(true);
//         setSizes(SIZES_THREE_PANELS);
//     };

//     const handleToggleCorrectionPanel = () => {
//         if (showCorrectionPanel) {
//             setShowCorrectionPanel(false);
//             setSizes(SIZES_TWO_PANELS);
//         } else {
//             openCorrectionPanel();
//         }
//     };

//     const handleToggleCorrectionMode = () => {
//         setIsCorrectionMode(!isCorrectionMode);
//     };

//     const { generate: generateCorrections, isGenerating } = useAiCorrections({
//         editor,
//         writingQuestionId: assignment?.writingQuestion.id,
//         onApplied: openCorrectionPanel,
//     });

//     if (isLoading) {
//         return <div className="h-96 animate-pulse rounded-2xl border border-border bg-surface" />;
//     }

//     if (error) {
//         return (
//             <div className="rounded-2xl border border-error/40 bg-error-bg px-6 py-10 text-center text-sm text-error">
//                 {error.message}
//             </div>
//         );
//     }

//     if (!assignment || !membership) return null;

//     return (
//         <Splitter className="rounded-2xl border border-border bg-bg" onResize={setSizes}>
//             <Splitter.Panel size={sizes[0]} min="20%" max="50%">
//                 <div className="flex flex-col gap-1.5 p-6">
//                     <WritingQuestionPanel question={assignment.writingQuestion} />
//                     <AssignmentNote note={assignment.description} />
//                 </div>
//             </Splitter.Panel>

//             <Splitter.Panel size={sizes[1]} min="30%">
//                 <div className="p-6">
//                     <WritingEditor
//                         isCorrectionPanelOpen={showCorrectionPanel}
//                         onToggleCorrectionPanel={handleToggleCorrectionPanel}
//                         canCorrect={isStaff}
//                         isCorrectionMode={isCorrectionMode}
//                         onToggleCorrectionMode={handleToggleCorrectionMode}
//                         onEditorChange={setEditor}
//                         onFix={generateCorrections}
//                         isFixing={isGenerating}
//                     />
//                 </div>
//             </Splitter.Panel>

//             {showCorrectionPanel && (
//                 <Splitter.Panel size={sizes[2]} min="20%" max="40%">
//                     <div className="relative h-full">
//                         <div className="absolute inset-0 flex flex-col p-6">
//                             <CorrectionPanel 
//                                 editor={editor} 
//                                 canEdit={isStaff}
//                             />
//                         </div>
//                     </div>
//                 </Splitter.Panel>
//             )}
//         </Splitter>
//     );
// }

export default function WritingAssignmentPage() {
    return (
        <div>

        </div>
    );
}