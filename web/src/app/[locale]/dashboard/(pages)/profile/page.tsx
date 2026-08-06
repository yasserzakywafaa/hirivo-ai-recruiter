import DashboardProfileContent from "./features/dashboardProfileContent";
import { DashboardProfileContextProvider } from "./store/Provider";

const ProfilePage = () => {
  return (
    <DashboardProfileContextProvider>
      <DashboardProfileContent />
    </DashboardProfileContextProvider>
  );
};

export default ProfilePage;
