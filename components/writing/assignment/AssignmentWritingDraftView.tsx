import { WritingAssignment } from "@/types/writing-assignment-type";
import { WritingAttempt } from "@/types/writing-attempt-type";

type AssignmentWritingDraftViewProps = {
    courseId: string;
    assignment: WritingAssignment;
    attempt: WritingAttempt;
};

export default function AssignmentWritingDraftView({ courseId, assignment, attempt } : AssignmentWritingDraftViewProps) {
    return (
        <div>

        </div>
    );
}