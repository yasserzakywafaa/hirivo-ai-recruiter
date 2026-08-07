"use client";

import LanguageSwitcher from "./LanguageSwitcher/LanguageSwitcher";

export enum LocaleOriginatorEnum {
  MAIN_APP = "Main App",
  DASHBOARD = "Dashboard",
}

interface LocaleSwitcherProps {
  originator?: LocaleOriginatorEnum;
}

/** @deprecated Use LanguageSwitcher or SettingsMenuButton instead. */
const LocaleSwitcher = ({
  originator = LocaleOriginatorEnum.MAIN_APP,
}: LocaleSwitcherProps) => {
  if (originator === LocaleOriginatorEnum.DASHBOARD) {
    return <LanguageSwitcher variant="list" />;
  }

  return null;
};

export default LocaleSwitcher;
export { LanguageSwitcher };
