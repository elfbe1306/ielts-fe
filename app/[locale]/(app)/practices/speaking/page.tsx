import { useTranslations } from "next-intl";

export default function SpeakingPracticesPage() {
    const t = useTranslations("practices.speaking");

    return (
        <>
            <div>
                <h1 className="font-serif font-bold text-2xl mb-1">
                    {t("title")}
                </h1>
                <p className="font-serif text-muted text-sm">
                    {t("subtitle")}
                </p>
            </div>
        </>
    )
}