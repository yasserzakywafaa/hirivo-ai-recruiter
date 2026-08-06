import AppContentClient from "@/src/lib/application/AppContentClient";
import AppContentServer from "@/src/lib/application/AppContentServer";
import AppContextProviders from "@/src/lib/application/AppContextProviders";
import LoaderLogo from "../../components/shared/Loader/LoaderLogo/LoaderLogo";
import { NextIntlClientProvider } from "next-intl";
import { Suspense } from "react";
import { getCookiePolicySSR } from "../../lib/utils/getCookiePolicySSR";

export type LocaleLayoutProps = {
  children: React.ReactNode;
};

const LocaleLayout = async (props: Readonly<LocaleLayoutProps>) => {
  const { children } = props;
  const { userCountryCode, showCookieBanner } = await getCookiePolicySSR();

  return (
    <NextIntlClientProvider>
      <AppContextProviders>
        <Suspense fallback={<LoaderLogo />}>
          <AppContentServer>
            <AppContentClient
              cookiesProps={{ userCountryCode, showCookieBanner }}
            >
              {children}
            </AppContentClient>
          </AppContentServer>
        </Suspense>
      </AppContextProviders>
    </NextIntlClientProvider>
  );
};

export default LocaleLayout;
