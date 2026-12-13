import { formatDateDDMMYYYY, formatTime, isOverdue } from "@/lib/utils";
import { WritingAssignment } from "@/types/writing-assignment-type";
import { useTranslations } from "next-intl";
import Button from "../../Button";
import { useRouter } from "@/i18n/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { assignmentWritingAttemptApi } from "@/lib/api/assignmentWritingAttemptApi";
import { assignmentWritingAttemptKeys, assignmentWritingAttemptQueries } from "@/lib/queries/assignmentWritingAttemptQueries";
import { useAppMessage } from "@/contexts/message-context";
import { ROUTES } from "@/lib/route";

type AssignmentWritingAttemptCardProps = {
    courseId: string;
    assignment: WritingAssignment;
};

export default function AssignmentWritingAttemptCard({ courseId, assignment } : AssignmentWritingAttemptCardProps) {
    const t = useTranslations("writing.assignment.attemptCard");
    const queryClient = useQueryClient();
    const message = useAppMessage();
    const router = useRouter();

    const overdue = isOverdue(assignment.dueDate, assignment.dueTime);
    const canStart = !overdue || assignment.allowLateSubmission;

    const attemptQuery = useQuery(assignmentWritingAttemptQueries.me(courseId, assignment.id));
    const myAttempt = attemptQuery.data;

    const { mutate: startAttempt } = useMutation({
        mutationFn: () => assignmentWritingAttemptApi.create(courseId, assignment.id),
        onSuccess: (attempt) => {
            queryClient.setQueryData(assignmentWritingAttemptKeys.me(courseId, assignment.id), attempt);
            router.push(ROUTES.writingAssignmentAttempt(courseId, assignment.id, attempt.id));
        },
        onError: (error) => {
            message.error(error.message);
        }
    });

    const goToAttempt = (attemptId: string) => {
        router.push(ROUTES.writingAssignmentAttempt(courseId, assignment.id, attemptId));
    };

    return (
        <div className="flex w-full shrink-0 flex-col gap-4 rounded-2xl border border-border bg-bg p-5 lg:w-100">
            <p className="font-semibold text-fg">{t("title")}</p>

            <div className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                overdue ? "border-error/30 bg-error-bg" : "border-transparent bg-surface"
            }`}>
                <p className={`text-sm ${overdue ? "text-error" : "text-muted"}`}>{t("dueLabel")}</p>
                <p className={`text-sm font-semibold tabular-nums ${overdue ? "text-error" : "text-fg"}`}>
                    {formatTime(assignment.dueTime)} · {formatDateDDMMYYYY(assignment.dueDate)}
                </p>
            </div>

            {attemptQuery.isLoading ? (
                <div className="h-10 animate-pulse rounded-xl bg-surface" />
            ) : attemptQuery.error ? (
                <p className="text-sm text-error">{attemptQuery.error.message}</p>
            ) : myAttempt ? (
                <Button
                    label={t("continue")}
                    type="button"
                    fullWidth
                    onClick={() => goToAttempt(myAttempt.id)}
                />
            ) : canStart && (
                <Button 
                    label={t("start")} 
                    type="button" 
                    fullWidth 
                    onClick={() => startAttempt()}
                />
            )}
        </div>
    );
}