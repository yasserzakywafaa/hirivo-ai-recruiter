import {
  DevicesRounded,
  EdgesensorHighRounded,
  ViewQuiltRounded,
} from "@mui/icons-material";
import { useLocale, useTranslations } from "next-intl";

export interface FeaturesItem {
  icon: React.ReactElement;
  title: string;
  description: string;
  imageLight: string;
  imageDark: string;
}

export const getFeaturesItems = () => {
  const locale = useLocale();
  const t = useTranslations();
  const isArabic = locale === "ar";

  const featuresItems: FeaturesItem[] = [
    {
      icon: <DevicesRounded />,
      title: t("FEATURES.ITEMS.ITEM_3.TITLE"),
      description: t("FEATURES.ITEMS.ITEM_3.DESCRIPTION"),
      imageLight: `url("/images/features/talent_analytics.png")`,
      imageDark: `url("/images/features/talent_analytics.png")`,
    },
    {
      icon: <ViewQuiltRounded />,
      title: t("FEATURES.ITEMS.ITEM_1.TITLE"),
      description: t("FEATURES.ITEMS.ITEM_1.DESCRIPTION"),
      imageLight: isArabic
        ? `url("/images/features/ai_powered_interview_screening_faisal.png")`
        : `url("/images/features/ai_powered_interview_screening_olivia.png")`,
      imageDark: isArabic
        ? `url("/images/features/ai_powered_interview_screening_faisal.png")`
        : `url("/images/features/ai_powered_interview_screening_olivia.png")`,
    },
    {
      icon: <EdgesensorHighRounded />,
      title: t("FEATURES.ITEMS.ITEM_2.TITLE"),
      description: t("FEATURES.ITEMS.ITEM_2.DESCRIPTION"),
      imageLight: `url("/images/features/automated_CV_matching.png")`,
      imageDark: `url("/images/features/automated_CV_matching.png")`,
    },
  ];

  return featuresItems;
};
