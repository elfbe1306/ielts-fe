import SelectInput from "@/components/form-input/SelectInput";
import { useAuth } from "@/hooks/useAuth";
import { assignmentWritingAttemptQueries } from "@/lib/queries/assignmentWritingAttemptQueries";
import { AssignmentMember } from "@/types/assignment-member-type";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

type AttemptMemberSelectProps = {
    courseId: string;
    assignmentId: string;
    attemptId: string;
    onlineUserIds: string[];
    onChange: (member: AssignmentMember) => void;
};

export default function AttemptMemberSelect({ courseId, assignmentId, attemptId, onlineUserIds, onChange } : AttemptMemberSelectProps) {
    const t = useTranslations("writing.assignment.attemptMemberSelect");
    const tCommon = useTranslations("writing.common");
    const tRole = useTranslations("courses.member.role");

    const { user } = useAuth();

    const membersQuery = useQuery(assignmentWritingAttemptQueries.members(courseId, assignmentId));

    const members = membersQuery.data ?? [];

    const selected = members.find((member) => member.attempt?.id === attemptId);

    const renderStatus = (member: AssignmentMember) => {
        const attempt = member.attempt;

        if (!attempt) {
            return <span className="text-muted">{t("notStarted")}</span>;
        }

        if (attempt.status === "SUBMITTED") {
            return <span className="font-medium text-accent">{tCommon("attemptStatus.SUBMITTED")}</span>;
        }

        if (attempt.status === "GRADING") {
            return <span className="font-medium text-amber-600">{tCommon("attemptStatus.GRADING")}</span>;
        }

        if (attempt.status === "GRADED") {
            return <span className="font-medium text-success">{tCommon("attemptStatus.GRADED")}</span>;
        }

        return <span className="font-medium text-fg">{tCommon("attemptStatus.DRAFT")}</span>;
    };

    const handleChange = (memberId: string) => {
        const member = members.find((item) => item.id === memberId);
        if (!member) return;

        onChange(member);
    };

    const options = members.map((member) => ({
        value: member.id,
        label: (
            <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                    <span className={`size-2 flex-none rounded-full ${
                        onlineUserIds.includes(member.id) ? "bg-success" : "bg-border"
                    }`} />
                    <span className="truncate">{member.fullName}</span>
                    {member.id === user?.id && (
                        <span className="flex-none text-muted">({t("you")})</span>
                    )}
                    <span className="flex-none text-muted">{tRole(member.role)}</span>
                </div>
                <span className="flex-none">{renderStatus(member)}</span>
            </div>
        ),
        disabled: !member.attempt,
    }));

    return (
        <div className="w-100">
            <SelectInput<string>
                value={selected?.id ?? ""}
                onChange={handleChange}
                options={options}
            />
        </div>
    );
}