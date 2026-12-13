"use client";

import AppBreadcrumb, { BreadcrumbItem } from "@/components/AppBreadcrumb";
import { ROUTES } from "@/lib/route";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";

export default function WritingPracticeLayout({ children } : { children: React.ReactNode }) {
    const { questionId, attemptId } = useParams<{ questionId?: string; attemptId?: string }>();
    const t = useTranslations("practices.writing.breadcrumbs");

    const breadcrumbItems: BreadcrumbItem[] = [
        {
            title: t("practices"),
            path: ROUTES.practices.root,
        },
        {
            title: t("writing"),
            path: ROUTES.practices.writing,
        },
    ];

    if (questionId) {
        breadcrumbItems.push({
            title: t("essay"),
            path: ROUTES.practices.writingQuestion(questionId),
        });
    }

    if (questionId && attemptId) {
        breadcrumbItems.push({
            title: t("attempt"),
            path: ROUTES.practices.writingAttempt(questionId, attemptId),
        });
    }

    return (
        <>
            <AppBreadcrumb items={breadcrumbItems} />

            <div className="mt-4">
                {children}
            </div>
        </>
    );
}