import { CRITERIA, CRITERION_FILTER_STYLES, CriterionFilter } from "@/types/writing-criterion-type";
import { useTranslations } from "next-intl"
import { useState } from "react";

const FILTERS: CriterionFilter[] = ["ALL", ...CRITERIA];

export default function CorrectionPanel () {
    const t = useTranslations("writingWorkspace.correctionPanel");

    const [filter, setFilter] = useState<CriterionFilter>("ALL");

    return (
        <div className="flex flex-1 flex-col gap-3">
            <p className="font-semibold text-fg">{t("title")}</p>

            <div className="flex flex-wrap gap-1.5">
                {FILTERS.map((item) => {
                    const isActive = item === filter;
                    const style = CRITERION_FILTER_STYLES[item];

                    return (
                        <button
                            key={item}
                            type="button"
                            onClick={() => setFilter(item)}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                                isActive ? style.active : style.inactive
                            }`}
                        >
                            <span className={`size-2 rounded-full ${style.dot}`} />
                            {item === "ALL" ? t("all") : item}
                        </button>
                    );
                })}
            </div>
        </div>
    )
}