"use client";

import { writingAssignmentQueries } from "@/lib/queries/writingAssignmentQueries";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

export default function WritingAssignmentPage() {
    const { courseId, assignmentId } = useParams<{ courseId: string; assignmentId: string }>();

    const { data, isLoading } = useQuery(writingAssignmentQueries.detail(courseId, assignmentId));

    return (
        <>

        </>
    );
}