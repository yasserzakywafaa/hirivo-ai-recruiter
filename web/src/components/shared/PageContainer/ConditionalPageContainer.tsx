"use client";

import PageContainer from "@/src/components/shared/PageContainer/PageContainer";
import routes from "@/src/lib/application/routes";
import { usePathname } from "next/navigation";

interface ConditionalPageContainerProps {
  children: React.ReactNode;
}

const ConditionalPageContainer = ({
  children,
}: ConditionalPageContainerProps) => {
  const pathname = usePathname();

  const shouldHideNavbarFooter = pathname.includes(routes.jobs.root);

  return (
    <PageContainer
      hasNavbar={!shouldHideNavbarFooter}
      hasFooter={!shouldHideNavbarFooter}
    >
      {children}
    </PageContainer>
  );
};

export default ConditionalPageContainer;
