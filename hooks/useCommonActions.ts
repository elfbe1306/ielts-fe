import { useTranslations } from "next-intl";

export function useCommonActions() {
    return useTranslations("common.actions");
}