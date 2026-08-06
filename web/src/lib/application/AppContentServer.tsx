import "./App.scss";

interface AppContentServerProps {
  children: React.ReactNode;
}

const AppContentServer = ({ children }: AppContentServerProps) => {
  return <>{children}</>;
};

export default AppContentServer;
