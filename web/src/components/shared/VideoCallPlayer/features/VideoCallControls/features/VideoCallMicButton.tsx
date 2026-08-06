import { Box, IconButton, Menu, MenuItem } from "@mui/material";
import { KeyboardArrowDown, Mic, MicOff } from "@mui/icons-material";

import { DailyCall } from "@daily-co/daily-js";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";
import { useState } from "react";

interface VideoCallMicButtonProps {
  localStream?: MediaStream | null;
  audioDevices: MediaDeviceInfo[];
  callRef: React.RefObject<DailyCall | undefined>;
  handleSetLocalStream?: (stream: MediaStream) => void;
}

const VideoCallMicButton = (props: VideoCallMicButtonProps) => {
  const [micOn, setMicOn] = useState(true);
  const { isMobile, isTablet } = useDeviceSize();
  const { callRef, audioDevices } = props;
  const [micMenuAnchor, setMicMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedMic, setSelectedMic] = useState<string | undefined>(undefined);

  const handleMicMenuOpen = (event: React.MouseEvent<HTMLElement>) =>
    setMicMenuAnchor(event.currentTarget);

  const handleMicMenuClose = () => setMicMenuAnchor(null);

  const handleMicToggle = async () => {
    const newMicState = !micOn;
    setMicOn(newMicState);
    try {
      await callRef.current?.setLocalAudio(newMicState);
    } catch (error) {
      console.error("Failed to toggle microphone:", error);
      setMicOn(!newMicState);
    }
  };

  const handleMicChange = async (deviceId: string) => {
    // For Daily.co call
    if (callRef.current) {
      try {
        await callRef.current.setInputDevicesAsync({ audioDeviceId: deviceId });
        setSelectedMic(deviceId);
      } catch (error) {
        console.error("❌ Failed to switch microphone with Daily.co:", error);
      }
      return;
    }
  };

  const handleOptionSelect = (deviceId: string) => async () => {
    await handleMicChange(deviceId);
    setSelectedMic(deviceId);
    handleMicMenuClose();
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
          aria-label="Toggle microphone"
          size={isMobile ? "small" : isTablet ? "medium" : "large"}
          sx={{
            color: "#000",
            bgcolor: "#fff",
            p: isMobile ? 1 : isTablet ? 1 : 2,
          }}
          onClick={handleMicToggle}
        >
          {micOn ? <Mic /> : <MicOff />}
        </IconButton>

        <IconButton
          size={isMobile ? "small" : isTablet ? "medium" : "large"}
          color="inherit"
          onClick={handleMicMenuOpen}
        >
          <KeyboardArrowDown />
        </IconButton>

        <Menu
          anchorEl={micMenuAnchor}
          open={Boolean(micMenuAnchor)}
          onClose={handleMicMenuClose}
        >
          {audioDevices.map((device) => (
            <MenuItem
              key={device.deviceId}
              selected={selectedMic === device.deviceId}
              onClick={handleOptionSelect(device.deviceId)}
            >
              {device.label || `Mic ${device.deviceId.slice(-4)}`}
            </MenuItem>
          ))}
        </Menu>
      </Box>
    </Box>
  );
};

export default VideoCallMicButton;
