import ConditionalPageContainer from "@/src/components/shared/PageContainer/ConditionalPageContainer";

export type LocalePagesLayoutProps = {
  children: React.ReactNode;
};

const LocalePagesLayout = async (props: Readonly<LocalePagesLayoutProps>) => {
  const { children } = props;

  return <ConditionalPageContainer>{children}</ConditionalPageContainer>;
};

export default LocalePagesLayout;
