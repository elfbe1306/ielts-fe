import { WritingAssignment } from "@/types/writing-assignment-type";
import { WritingAttempt } from "@/types/writing-attempt-type";

type AssignmentAttemptWritingViewProps = {
    courseId: string;
    assignment: WritingAssignment;
    attempt: WritingAttempt;
};

export default function AssignmentAttemptWritingView({ courseId, assignment, attempt } : AssignmentAttemptWritingViewProps) {
    return (
        <div>

        </div>
    );
}