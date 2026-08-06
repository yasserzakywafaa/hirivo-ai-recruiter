import { LocaleCodeEnum } from "../types/locales";
import { useLocale } from "next-intl";

const useLocalDirection = (): boolean => {
  const locale = useLocale();
  const hasRTL = locale === LocaleCodeEnum.ARABIC;

  return hasRTL;
};

export default useLocalDirection;
