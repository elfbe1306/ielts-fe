"use client";

import AppBreadcrumb, { BreadcrumbItem } from "@/components/AppBreadcrumb";
import { ROUTES } from "@/lib/route";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";

export default function WritingPracticeLayout({ children } : { children: React.ReactNode }) {
    const { questionId } = useParams<{ questionId?: string }>();
    const t = useTranslations("writing.breadcrumbs");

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

    return (
        <>
            <AppBreadcrumb items={breadcrumbItems} />

            <div className="mt-4">
                {children}
            </div>
        </>
    );
}