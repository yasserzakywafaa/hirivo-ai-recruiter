import { Box, IconButton, Menu, MenuItem } from "@mui/material";
import { KeyboardArrowDown, Videocam, VideocamOff } from "@mui/icons-material";

import { DailyCall } from "@daily-co/daily-js";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";
import { useState } from "react";

interface VideoCallCameraButtonProps {
  localStream?: MediaStream | null;
  videoDevices: MediaDeviceInfo[];
  callRef: React.RefObject<DailyCall | undefined>;
  handleSetLocalStream?: (stream: MediaStream) => void;
}

const VideoCallCameraButton = (props: VideoCallCameraButtonProps) => {
  const { callRef, videoDevices } = props;
  const [camOn, setCamOn] = useState(true);
  const { isMobile, isTablet } = useDeviceSize();
  const [camMenuAnchor, setCamMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedCam, setSelectedCam] = useState<string | undefined>(undefined);

  const handleCamMenuOpen = (event: React.MouseEvent<HTMLElement>) =>
    setCamMenuAnchor(event.currentTarget);

  const handleCamMenuClose = () => setCamMenuAnchor(null);

  const handleCameraToggle = async () => {
    const newCamState = !camOn;
    setCamOn(newCamState);
    try {
      await callRef.current?.setLocalVideo(newCamState);
    } catch (error) {
      console.error("Failed to toggle camera:", error);
      setCamOn(!newCamState);
    }
  };

  const handleCameraChange = async (deviceId: string) => {
    // For Daily.co call
    if (callRef.current) {
      try {
        await callRef.current.setInputDevicesAsync({ videoDeviceId: deviceId });
        setSelectedCam(deviceId);
      } catch (error) {
        console.error("❌ Failed to switch camera with Daily.co:", error);
      }
      return;
    }
  };

  const handleOptionSelect = (deviceId: string) => async () => {
    await handleCameraChange(deviceId);
    setSelectedCam(deviceId);
    handleCamMenuClose();
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 0.5,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          borderTopLeftRadius: "30px",
          borderBottomLeftRadius: "30px",
          borderTopRightRadius: "25px",
          borderBottomRightRadius: "25px",
          backdropFilter: "blur(10px)",
          backgroundColor: "rgba(225, 225, 225, 0.2)",
        }}
      >
        <IconButton
          aria-label="Toggle camera"
          size={isMobile ? "small" : isTablet ? "medium" : "large"}
          sx={{
            color: "#000",
            bgcolor: "#fff",
            p: isMobile ? 1 : isTablet ? 1 : 2,
          }}
          onClick={handleCameraToggle}
        >
          {camOn ? <Videocam /> : <VideocamOff />}
        </IconButton>

        <IconButton
          color="inherit"
          size={isMobile ? "small" : isTablet ? "medium" : "large"}
          onClick={handleCamMenuOpen}
        >
          <KeyboardArrowDown />
        </IconButton>

        <Menu
          anchorEl={camMenuAnchor}
          open={Boolean(camMenuAnchor)}
          onClose={handleCamMenuClose}
        >
          {videoDevices.map((device) => (
            <MenuItem
              key={device.deviceId}
              selected={selectedCam === device.deviceId}
              onClick={handleOptionSelect(device.deviceId)}
            >
              {device.label || `Camera ${device.deviceId.slice(-4)}`}
            </MenuItem>
          ))}
        </Menu>
      </Box>
    </Box>
  );
};

export default VideoCallCameraButton;
