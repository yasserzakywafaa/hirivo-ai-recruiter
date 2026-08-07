import { LocaleCodeEnum } from "@/src/lib/types/locales";

export interface LanguageOption {
  value: LocaleCodeEnum;
  label: string;
  image: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    value: LocaleCodeEnum.ENGLISH,
    label: "English",
    image: "/images/languages/uk_flag.png",
  },
  {
    value: LocaleCodeEnum.ARABIC,
    label: "العربية",
    image: "/images/languages/ksa_flag.png",
  },
  {
    value: LocaleCodeEnum.GERMAN,
    label: "Deutsch",
    image: "/images/languages/germany_flag.png",
  },
  {
    value: LocaleCodeEnum.FRENCH,
    label: "Français",
    image: "/images/languages/france_flag.png",
  },
];
