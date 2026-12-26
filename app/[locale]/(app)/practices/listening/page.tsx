import { useTranslations } from "next-intl";

export default function ListeningPracticesPage() {
    const t = useTranslations("practices.listening");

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