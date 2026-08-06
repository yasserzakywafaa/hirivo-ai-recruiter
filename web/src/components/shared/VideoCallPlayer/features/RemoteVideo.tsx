import { Box, Typography } from "@mui/material";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { borderRadius } from "@/src/lib/application/shared/themes";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";

interface RemoteVideoProps {
  id: string;
  participant: any;
  callTimer: string;
  remoteParticipantsCount: number;
}

const RemoteVideo = ({
  id,
  participant,
  callTimer,
  remoteParticipantsCount,
}: RemoteVideoProps) => {
  const { isMobile } = useDeviceSize();
  const hasMultipleParticipants = remoteParticipantsCount > 1;

  // [TEST] Add test remote video for development/testing. Using a CORS-enabled video for testing
  const testVideoSrc =
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
  // "https://storage.googleapis.com/ai_recruiter_bucket_prod/assets/videos/olivia_character_no_audio.mp4"
  const videoSrc = APP_CONSTANTS.IS_LOCAL
    ? testVideoSrc
    : participant.tracks.video.persistentTrack;

  return (
    <Box
      sx={{
        overflow: "hidden",
        position: "relative",
        borderRadius: `${borderRadius}px`,
        width: "100%",
        height: "100%",
        aspectRatio: isMobile ? "16/9" : "16/9",
        objectFit: "cover",
        padding: isMobile ? "0.5rem" : "unset",
        ...(hasMultipleParticipants && {
          flexBasis: "40%",
          height: "auto",
          minHeight: isMobile ? "auto" : "50%",
        }),
      }}
    >
      <video
        id={`remote-video-${id}`}
        autoPlay
        playsInline
        src={videoSrc}
        crossOrigin="anonymous"
        style={{
          width: "100%",
          height: isMobile ? "100%" : "100%",
          objectFit: hasMultipleParticipants && isMobile ? "contain" : "cover",
          background: "#222",
        }}
      />
      <audio id={`remote-audio-${id}`} autoPlay playsInline />

      <Box
        component="span"
        sx={{
          px: 1,
          py: 0.5,
          bottom: 65,
          right: 20,
          color: "#fff",
          display: "flex",
          width: "fit-content",
          textAlign: "center",
          position: "absolute",
          borderRadius: `${borderRadius}px`,
          backgroundColor: "rgba(0,0,0,0.5)",
        }}
      >
        {callTimer}
      </Box>

      <Box
        sx={{
          right: 20,
          bottom: 25,
          px: 1,
          py: 0.5,
          position: "absolute",
          bgcolor: "rgba(0,0,0,0.5)",
          borderRadius: `${borderRadius}px`,
        }}
      >
        <Typography variant="caption">
          {participant.user_name || id.slice(-4)}
        </Typography>
      </Box>
    </Box>
  );
};

export default RemoteVideo;
