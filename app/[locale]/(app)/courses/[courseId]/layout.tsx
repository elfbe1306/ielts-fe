"use client";

import AppBreadcrumb, { BreadcrumbItem } from "@/components/AppBreadcrumb";
import { ROUTES } from "@/lib/route";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";

export default function CourseDetailLayout({ children } : { children: React.ReactNode }) {
    const { courseId, assignmentId, attemptId } = useParams<{ courseId: string; assignmentId?: string; attemptId?: string }>();
    const t = useTranslations("courses.detail.breadcrumbs");

    const breadcrumbItems: BreadcrumbItem[] = [
        {
            title: t("courses"),
            path: ROUTES.courses,
        },
        {
            title: t("detail"),
            path: ROUTES.courseDetail(courseId)
        },
    ];

    if (assignmentId) {
        breadcrumbItems.push({
            title: t("essay"),
            path: ROUTES.writingAssignment(courseId, assignmentId),
        });
    }

    if (assignmentId && attemptId) {
        breadcrumbItems.push({
            title: t("attempt"),
            path: ROUTES.writingAssignmentAttempt(courseId, assignmentId, attemptId),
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