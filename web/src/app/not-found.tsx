import LocaleLayout from "./[locale]/layout";
import LocalePagesLayout from "./[locale]/(pages)/layout";
import NotFoundContent from "./[locale]/(pages)/NotFoundContent";

export { generateMetadata } from "./[locale]/(pages)/not-found";

/**
 * Unknown URLs. Next renders this outside [locale], so it adds the same layouts; the language comes
 * from the middleware. A catch-all page calling notFound() would answer 200, because the locale
 * layout streams (Suspense) before the page runs.
 */
const RootNotFoundPage = () => (
  <LocaleLayout>
    <LocalePagesLayout>
      <NotFoundContent />
    </LocalePagesLayout>
  </LocaleLayout>
);

export default RootNotFoundPage;
