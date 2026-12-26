import { useTranslations } from "next-intl";
import { useFormatter, useNow } from "next-intl";
import StatCard from "@/components/dashboard/StatCard";


export  default function TeacherDashboard() {

    const t = useTranslations("dashboard.teacher");

    const format = useFormatter();

    const now = useNow();

    const today = format.dateTime(now, {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    });

    return (
        <>
            <h1 className="font-serif font-bold text-2xl mb-1">{t("title")}</h1>
            <div className="flex items-center justify-between mb-5">
                <p className="font-serif text-muted text-sm mb-1">{t("subtitle")}</p>
                <p className="font-serif text-sm mb-1 text-fg italic">{today}</p>
            </div> 
            <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(240px,1fr))]">
                <StatCard
                    label={t("stats.pending.label")}
                    value={12}
                    unit={t("stats.pending.unit")}
                />
                <StatCard
                    label={t("stats.courses.label")}
                    value={3}
                    unit={t("stats.courses.unit")}
                />
                <StatCard
                    label={t("stats.students.label")}
                    value={74}
                    unit={t("stats.students.unit")}
                />
                <StatCard
                    label={t("stats.students.label")}
                    value={74}
                />
            </div>
        </>
    );
}