import { Clear } from "@mui/icons-material";
import { DailyCall } from "@daily-co/daily-js";
import { IconButton } from "@mui/material";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";

interface VideoCallLeaveButtonProps {
  callRef: React.RefObject<DailyCall | undefined>;
  handleEndConversation?: () => void;
}

const VideoCallLeaveButton = (props: VideoCallLeaveButtonProps) => {
  const { handleEndConversation } = props;
  const { isMobile, isTablet } = useDeviceSize();

  const handleEndConversationClick = () => {
    if (handleEndConversation) {
      handleEndConversation();
    }
  };

  return (
    <IconButton
      aria-label="Leave call"
      size={isMobile ? "small" : isTablet ? "medium" : "large"}
      sx={{
        color: "#fff",
        bgcolor: "error.main",
        p: isMobile ? 1 : isTablet ? 1 : 2,
        "&:hover": { bgcolor: "error.dark" },
      }}
      onClick={handleEndConversationClick}
    >
      <Clear />
    </IconButton>
  );
};

export default VideoCallLeaveButton;
