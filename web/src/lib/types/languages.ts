export interface Language {
  name: string;
  value: SupportedLanguages;
}

export enum SupportedLanguages {
  en = "en",
  ar = "ar",
  de = "de",
  fr = "fr",
}

export const Languages: Language[] = [
  { name: "English", value: SupportedLanguages.en },
  { name: "Arabic", value: SupportedLanguages.ar },
  { name: "German", value: SupportedLanguages.de },
  { name: "French", value: SupportedLanguages.fr },
];
