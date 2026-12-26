"use client";

import { useAuth } from "@/hooks/useAuth";
import TeacherDashboard from "@/components/dashboard/TeacherDashboard";
import AdminDashboard from "@/components/dashboard/AdminDashboard";
import StudentDashboard from "@/components/dashboard/StudentDashboard";


export default function DashboardPage() {
    const { user } = useAuth();

    if (!user) return null;

    if (user.role === "TEACHER") {
        return <TeacherDashboard />;
    }
    if (user.role === "ADMIN") {
        return <AdminDashboard />;
    }
    return (
        <StudentDashboard />
    );
}