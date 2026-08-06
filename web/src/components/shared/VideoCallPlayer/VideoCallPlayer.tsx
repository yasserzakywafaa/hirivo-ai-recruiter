"use client";

import { Alert, Box, Button } from "@mui/material";
import {
  blobToFile,
  generateScreenshotFilename,
  takeScreenshot,
} from "@/src/lib/utils/screenshotCapture";
import { useEffect, useRef, useState } from "react";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { DailyCall } from "@daily-co/daily-js";
import DailyIframe from "@daily-co/daily-js";
import LocalVideo from "./features/LocalVideo";
import RemoteVideo from "./features/RemoteVideo";
import VideoCallControls from "./features/VideoCallControls/VideoCallControls";
import { borderRadius } from "@/src/lib/application/shared/themes";
import { silentScreenshotUpload } from "@/src/lib/api/(services)/screenshots";
import { useCallTimer } from "@/src/lib/hooks";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";

// Extend the Window interface to include the custom property
declare global {
  interface Window {
    _dailyCallObject: DailyCall | undefined;
  }
}

const getOrCreateCallObject = () => {
  // Use a property on window to store the singleton
  if (!window._dailyCallObject) {
    window._dailyCallObject = DailyIframe.createCallObject();
  }
  return window._dailyCallObject;
};

export interface VideoCallPlayerProps {
  videoCallUrl: string;
  handleEndConversation?: () => void;
  interviewId?: string;
}

const VideoCallPlayer = (props: VideoCallPlayerProps) => {
  const {
    videoCallUrl = "https://tavus.daily.co/c1054b5f6d64c4ec",
    handleEndConversation,
    interviewId,
  } = props;
  const callRef = useRef<DailyCall>(undefined);
  const { isMobile } = useDeviceSize();
  const { display: callTimer, stopTimer } = useCallTimer(
    callRef.current || null
  );
  const [remoteParticipants, setRemoteParticipants] = useState<
    Record<string, any>
  >({});
  const [localParticipant, setLocalParticipant] = useState<any>(null);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [mediaPermission, setMediaPermission] = useState(false);

  // Screenshot functionality refs and state
  const screenshotIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const screenshotBtnRef = useRef<HTMLButtonElement | null>(null);
  const initialScreenshotDoneRef = useRef(false);
  const hasMultipleParticipants = Object.keys(remoteParticipants).length > 1;

  // [TEST] Add test remote participant for development/testing
  const addTestParticipants = async () => {
    const testRemoteParticipant = {
      user_name: "Test Participant",
      tracks: {
        video: {
          state: "playable",
          persistentTrack: null, // Will use hardcoded video in RemoteVideo component
        },
        audio: {
          state: "playable",
          persistentTrack: null,
        },
      },
    };

    // Get actual camera stream for local participant
    let localVideoTrack = null;
    let localAudioTrack = null;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      // Get video and audio tracks from the stream
      localVideoTrack = stream.getVideoTracks()[0];
      localAudioTrack = stream.getAudioTracks()[0];
    } catch (error) {
      console.error("❌ Failed to get media stream:", error);
    }
    const testLocalParticipant = {
      user_name: "You",
      tracks: {
        video: {
          state: "playable",
          persistentTrack: localVideoTrack,
        },
        audio: {
          state: "playable",
          persistentTrack: localAudioTrack,
        },
      },
    };

    if (APP_CONSTANTS.IS_LOCAL) {
      const testParticipants = {
        "test-participant-1": testRemoteParticipant,
        // "test-participant-2": testRemoteParticipant,
        // "test-participant-3": testRemoteParticipant,
        // "test-participant-4": testRemoteParticipant,
      };

      setRemoteParticipants(testParticipants);
      setLocalParticipant(testLocalParticipant);
    }
  };

  const handleCreateCall = async (): Promise<DailyCall> => {
    const call = getOrCreateCallObject();
    try {
      callRef.current = call;
      const joinedCall = await call.join({ url: videoCallUrl });
      console.log("📞 Joined call:", {
        joinedCall,
        interviewId,
      });

      call.on("participant-joined", () => updateRemoteParticipants(call));
      call.on("participant-updated", () => updateRemoteParticipants(call));
      call.on("participant-left", () => updateRemoteParticipants(call));

      // Initial update
      updateRemoteParticipants(call);
    } catch (error) {
      console.error("❌ Failed to create call:", error);
    }

    return call;
  };

  const updateRemoteParticipants = (call: DailyCall) => {
    const participants = call.participants();
    const remotes: Record<string, any> = {};

    Object.entries(participants).forEach(([id, participant]: [string, any]) => {
      if (id === "local") {
        setLocalParticipant(participant);
      } else {
        remotes[id] = participant;
      }
    });
    setRemoteParticipants(remotes);
  };

  const requestMediaPermission = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      setMediaPermission(true);
    } catch (e) {
      setMediaPermission(false);
    }
  };

  const getDevices = async () => {
    const devices = await navigator.mediaDevices.enumerateDevices();
    setAudioDevices(devices.filter((d) => d.kind === "audioinput"));
    setVideoDevices(devices.filter((d) => d.kind === "videoinput"));
  };

  // Silent screenshot capture function
  const captureAndUploadScreenshot = async () => {
    if (!interviewId) {
      console.warn("⚠️ No interviewId provided for S.S");
      return;
    }

    try {
      // Get the entire VideoCallPlayer component
      const videoCallPlayer = document.querySelector(
        ".video-call-player"
      ) as HTMLElement;
      if (!videoCallPlayer) {
        console.warn("⚠️ VideoCallPlayer component not found for S.S");
        return;
      }

      // Take screenshot of entire VideoCallPlayer component
      const screenshot = await takeScreenshot(videoCallPlayer, {
        quality: 1,
        format: "image/png",
      });

      // Convert to file
      const filename = generateScreenshotFilename(`interview-${interviewId}`);
      const screenshotFile = blobToFile(screenshot.blob, filename);

      // Upload screenshot silently
      const uploadSuccess = await silentScreenshotUpload({
        interviewId,
        screenshotFile,
      });

      if (!uploadSuccess) {
        console.warn("⚠️ Failed to upload page S.S");
      }
    } catch (error) {
      console.error("❌ Error in S.S:", error);
    }
  };

  const setUp = async () => {
    await getDevices();
    await handleCreateCall();
  };

  useEffect(() => {
    if (mediaPermission) {
      setUp();
    }
  }, [mediaPermission]);

  // Attach remote video and audio tracks
  useEffect(() => {
    // Handle local video
    if (
      localParticipant?.tracks?.video?.state === "playable" &&
      localParticipant?.tracks?.video?.persistentTrack
    ) {
      const localVideoEl = document.getElementById(
        "local-video"
      ) as HTMLVideoElement;
      if (localVideoEl) {
        localVideoEl.srcObject = new MediaStream([
          localParticipant.tracks.video.persistentTrack,
        ]);
      }
    }

    // Handle remote participants
    Object.entries(remoteParticipants).forEach(([id, p]) => {
      // Video
      const videoEl = document.getElementById(
        `remote-video-${id}`
      ) as HTMLVideoElement;
      if (
        videoEl &&
        p.tracks.video &&
        p.tracks.video.state === "playable" &&
        p.tracks.video.persistentTrack
      ) {
        videoEl.srcObject = new MediaStream([p.tracks.video.persistentTrack]);
      }
      // Audio
      const audioEl = document.getElementById(
        `remote-audio-${id}`
      ) as HTMLAudioElement;
      if (
        audioEl &&
        p.tracks.audio &&
        p.tracks.audio.state === "playable" &&
        p.tracks.audio.persistentTrack
      ) {
        audioEl.srcObject = new MediaStream([p.tracks.audio.persistentTrack]);
      }
    });
  }, [remoteParticipants, localParticipant]);

  // Reset initial trigger when interview changes
  useEffect(() => {
    initialScreenshotDoneRef.current = false;
  }, [interviewId]);

  // One-time trigger and interval when both local and at least one remote participant are present
  useEffect(() => {
    if (
      !interviewId ||
      !mediaPermission ||
      !localParticipant ||
      Object.keys(remoteParticipants || {}).length === 0
    ) {
      return;
    }

    // Clear any existing interval before setting a new one
    if (screenshotIntervalRef.current) {
      clearInterval(screenshotIntervalRef.current);
    }

    // Fire one-time screenshot if not yet done for this interview
    if (!initialScreenshotDoneRef.current) {
      initialScreenshotDoneRef.current = true;
      setTimeout(() => {
        screenshotBtnRef.current?.click();
      }, 2000);
    }

    // Start periodic screenshots
    screenshotIntervalRef.current = setInterval(() => {
      screenshotBtnRef.current?.click();
    }, 30000); // every 20s

    // Cleanup
    return () => {
      if (screenshotIntervalRef.current) {
        clearInterval(screenshotIntervalRef.current);
        screenshotIntervalRef.current = null;
      }
    };
  }, [interviewId, mediaPermission, localParticipant, remoteParticipants]);

  // Request permission on mount
  useEffect(() => {
    // Handle page unload events (refresh, close tab, navigate away)
    const handleBeforeUnload = () => {
      console.log("🧹 VideoCallPlayer cleanup running beforeunload");
      console.log("📞 Page unloading - ending call");
      callRef.current?.leave();
      stopTimer();
      handleEndConversation?.();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    requestMediaPermission();

    if (APP_CONSTANTS.IS_LOCAL) {
      // [TEST] Add test participant for development
      addTestParticipants();
    }

    return () => {
      // Clean up event listeners
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  return (
    <Box
      className="video-call-player"
      sx={{
        color: "#fff",
        width: "100%",
        display: "flex",
        bgcolor: "#000",
        maxWidth: "100%",
        overflow: "hidden",
        maxHeight: "100%",
        overflowY: isMobile ? "auto" : "hidden",
        aspectRatio: isMobile ? "unset" : "16/9",
        position: "relative",
        flexDirection: "column",
        borderRadius: `${borderRadius}px`,
        minHeight: isMobile ? "100%" : undefined,
      }}
    >
      {!mediaPermission ? (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Alert
            severity="warning"
            sx={{ display: "flex", alignItems: "center" }}
          >
            Permission denied. Please allow mic and camera access.
            <Button
              color="primary"
              variant="contained"
              sx={{ ml: 2 }}
              onClick={requestMediaPermission}
            >
              Allow access
            </Button>
          </Alert>
        </Box>
      ) : null}

      <Button
        sx={{ display: "none" }}
        ref={screenshotBtnRef}
        onClick={captureAndUploadScreenshot}
      />

      <Box
        sx={{
          flex: 1,
          position: "relative",
          display: isMobile ? "flex" : "block",
          flexDirection: isMobile ? "column" : "unset",
        }}
      >
        {/* Remote videos */}
        {Object.keys(remoteParticipants).length > 0 && (
          <Box
            id="remote-videos-wrapper"
            sx={{
              height: isMobile ? "unset" : "100%",
              ...(hasMultipleParticipants && {
                display: "flex",
                flexDirection: isMobile ? "column" : "row",
                flexWrap: !isMobile ? "wrap" : "nowrap",
                height: isMobile ? "55%" : "80%",
                justifyContent: "center",
                alignItems: "center",
                gap: 2,
              }),
            }}
          >
            {Object.entries(remoteParticipants).map(([id, participant]) => (
              <RemoteVideo
                id={id}
                key={id}
                callTimer={callTimer}
                participant={participant}
                remoteParticipantsCount={Object.keys(remoteParticipants).length}
              />
            ))}
          </Box>
        )}

        {/* Local video */}
        <LocalVideo />
      </Box>

      {/* Video Controls */}
      {mediaPermission && (
        <VideoCallControls
          callRef={callRef}
          audioDevices={audioDevices}
          videoDevices={videoDevices}
          handleEndConversation={handleEndConversation}
        />
      )}
    </Box>
  );
};

export default VideoCallPlayer;
