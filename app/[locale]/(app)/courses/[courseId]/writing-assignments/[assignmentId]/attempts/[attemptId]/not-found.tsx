"use client";

import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/lib/route";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";

export default function WritingAssignmentAttemptNotFound() {
    const t = useTranslations("notFound");
    const { courseId, assignmentId } = useParams<{ courseId: string; assignmentId: string }>();

    return (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-bg px-6 py-16 text-center">
            <p className="font-serif text-xl font-bold">{t("title")}</p>
            <p className="text-sm text-muted">{t("subtitle")}</p>
            <Link
                href={ROUTES.writingAssignment(courseId, assignmentId)}
                className="mt-2 text-sm font-medium text-accent hover:underline"
            >
                {t("backToAssignment")}
            </Link>
        </div>
    );
}