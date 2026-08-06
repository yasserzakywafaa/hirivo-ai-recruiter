import { Box } from "@mui/material";
import { DailyCall } from "@daily-co/daily-js";
import VideoCallCameraButton from "./features/VideoCallCameraButton";
import VideoCallLeaveButton from "./features/VideoCallLeaveButton";
import VideoCallMicButton from "./features/VideoCallMicButton";
import { borderRadius } from "@/src/lib/application/shared/themes";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";

interface VideoCallControlsProps {
  videoDevices: MediaDeviceInfo[];
  audioDevices: MediaDeviceInfo[];
  localStream?: MediaStream | null;
  callRef: React.RefObject<DailyCall | undefined>;
  handleEndConversation?: () => void;
  handleSetLocalStream?: (stream: MediaStream) => void;
}

const VideoCallControls = (props: VideoCallControlsProps) => {
  const { isMobile } = useDeviceSize();
  const { callRef, audioDevices, videoDevices, handleEndConversation } = props;

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        py: 3,
        gap: 3,
        position: isMobile ? "relative" : "absolute",
        left: "0",
        bottom: isMobile ? "0" : "1rem",
        bgcolor: "transparent",
        borderRadius: `${borderRadius}px`,
      }}
    >
      {/* Mic control with dropdown */}
      <VideoCallMicButton callRef={callRef} audioDevices={audioDevices} />

      {/* Camera control with dropdown */}
      <VideoCallCameraButton callRef={callRef} videoDevices={videoDevices} />

      {/* Leave button */}
      <VideoCallLeaveButton
        callRef={callRef}
        handleEndConversation={handleEndConversation}
      />
    </Box>
  );
};

export default VideoCallControls;
