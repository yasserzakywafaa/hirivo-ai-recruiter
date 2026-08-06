import { Box, Typography } from "@mui/material";

import useDeviceSize from "@/src/lib/hooks/useDeviceSize";

const LocalVideo = () => {
  const { isMobile } = useDeviceSize();

  const mobileStyle = {
    position: "relative",
    bottom: "unset",
    left: "unset",
    width: "100%",
    padding: "0.5rem",
  };

  return (
    <Box
      sx={{
        position: "absolute",
        bottom: "1rem",
        left: "1rem",
        width: "30%",
        ...(isMobile && mobileStyle),
      }}
    >
      <Box
        sx={{
          border: "1px solid #fff",
          borderRadius: 2,
          overflow: "hidden",
          position: "relative",
          aspectRatio: "16/9",
        }}
      >
        <video
          id="local-video"
          autoPlay
          playsInline
          controls={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            aspectRatio: "16/9",
            transform: "scaleX(-1)",
            backgroundColor: "#000",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: 8,
            left: 8,
            bgcolor: "rgba(0,0,0,0.5)",
            px: 1,
            py: 0.5,
            borderRadius: 1,
          }}
        >
          <Typography variant="caption" color="white">
            You
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default LocalVideo;
