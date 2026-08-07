"use client";

import { Alert, Box, Button } from "@mui/material";
import {
  blobToFile,
  generateScreenshotFilename,
  takeScreenshot,
} from "@/src/lib/utils/screenshotCapture";
import { useEffect, useRef, useState } from "react";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import DailyIframe, { DailyCall } from "@daily-co/daily-js";
import LocalVideo from "./features/LocalVideo";
import RemoteVideo from "./features/RemoteVideo";
import VideoCallControls from "./features/VideoCallControls/VideoCallControls";
import { borderRadius } from "@/src/lib/application/shared/themes";
import { silentScreenshotUpload } from "@/src/lib/api/(services)/screenshots";
import { useCallTimer } from "@/src/lib/hooks";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";

declare global {
  interface Window {
    _dailyCallObject: DailyCall | undefined;
  }
}

const isMeetingEndedError = (error: unknown): boolean => {
  const message =
    typeof error === "string"
      ? error
      : error && typeof error === "object" && "errorMsg" in error
        ? String((error as { errorMsg?: string }).errorMsg)
        : error && typeof error === "object" && "message" in error
          ? String((error as { message?: string }).message)
          : "";

  return /meeting has ended|meeting ended/i.test(message);
};

const destroyCallObject = async () => {
  const existing = window._dailyCallObject;
  if (!existing) return;

  try {
    const meetingState = existing.meetingState?.();
    if (meetingState && meetingState !== "left-meeting") {
      await existing.leave();
    }
  } catch {
    // Room may already be gone.
  }

  try {
    existing.destroy();
  } catch {
    // Ignore destroy races during Strict Mode remounts.
  }

  window._dailyCallObject = undefined;
};

const getOrCreateCallObject = (): DailyCall => {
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
  const hasEndedRef = useRef(false);
  const isJoiningRef = useRef(false);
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

  const screenshotIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const screenshotBtnRef = useRef<HTMLButtonElement | null>(null);
  const initialScreenshotDoneRef = useRef(false);
  const hasMultipleParticipants = Object.keys(remoteParticipants).length > 1;

  const endConversationOnce = async () => {
    if (hasEndedRef.current) return;
    hasEndedRef.current = true;
    stopTimer();
    await handleEndConversation?.();
  };

  const addTestParticipants = async () => {
    const testRemoteParticipant = {
      user_name: "Test Participant",
      tracks: {
        video: {
          state: "playable",
          persistentTrack: null,
        },
        audio: {
          state: "playable",
          persistentTrack: null,
        },
      },
    };

    let localVideoTrack = null;
    let localAudioTrack = null;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localVideoTrack = stream.getVideoTracks()[0];
      localAudioTrack = stream.getAudioTracks()[0];
    } catch (error) {
      console.warn(
        "⚠️ Failed to get media stream for test participants:",
        error
      );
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
      setRemoteParticipants({
        "test-participant-1": testRemoteParticipant,
      });
      setLocalParticipant(testLocalParticipant);
    }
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

  const handleCreateCall = async (): Promise<DailyCall | null> => {
    if (isJoiningRef.current) {
      return callRef.current || null;
    }

    isJoiningRef.current = true;

    try {
      await destroyCallObject();
      const call = getOrCreateCallObject();
      callRef.current = call;

      const handleLeftMeeting = () => {
        void endConversationOnce();
      };

      const handleCallError = (event: any) => {
        if (
          isMeetingEndedError(event) ||
          isMeetingEndedError(event?.errorMsg)
        ) {
          void endConversationOnce();
          return;
        }
        console.warn("⚠️ Daily call error:", event);
      };

      call.on("participant-joined", () => updateRemoteParticipants(call));
      call.on("participant-updated", () => updateRemoteParticipants(call));
      call.on("participant-left", () => updateRemoteParticipants(call));
      call.on("left-meeting", handleLeftMeeting);
      call.on("error", handleCallError);

      const joinedCall = await call.join({ url: videoCallUrl });
      console.log("📞 Joined call:", {
        joinedCall,
        interviewId,
      });

      updateRemoteParticipants(call);
      return call;
    } catch (error) {
      if (isMeetingEndedError(error)) {
        await endConversationOnce();
      } else {
        console.warn("⚠️ Failed to join call:", error);
      }
      return null;
    } finally {
      isJoiningRef.current = false;
    }
  };

  const requestMediaPermission = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      setMediaPermission(true);
    } catch {
      setMediaPermission(false);
    }
  };

  const getDevices = async () => {
    const devices = await navigator.mediaDevices.enumerateDevices();
    setAudioDevices(devices.filter((d) => d.kind === "audioinput"));
    setVideoDevices(devices.filter((d) => d.kind === "videoinput"));
  };

  const captureAndUploadScreenshot = async () => {
    if (!interviewId) {
      console.warn("⚠️ No interviewId provided for S.S");
      return;
    }

    try {
      const videoCallPlayer = document.querySelector(
        ".video-call-player"
      ) as HTMLElement;
      if (!videoCallPlayer) {
        console.warn("⚠️ VideoCallPlayer component not found for S.S");
        return;
      }

      const screenshot = await takeScreenshot(videoCallPlayer, {
        quality: 1,
        format: "image/png",
      });

      const filename = generateScreenshotFilename(`interview-${interviewId}`);
      const screenshotFile = blobToFile(screenshot.blob, filename);

      const uploadSuccess = await silentScreenshotUpload({
        interviewId,
        screenshotFile,
      });

      if (!uploadSuccess) {
        console.warn("⚠️ Failed to upload page S.S");
      }
    } catch (error) {
      console.warn("⚠️ Error in S.S:", error);
    }
  };

  useEffect(() => {
    if (!mediaPermission) return;

    const setUp = async () => {
      await getDevices();
      await handleCreateCall();
    };

    void setUp();

    return () => {
      void destroyCallObject();
      callRef.current = undefined;
    };
  }, [mediaPermission, videoCallUrl]);

  useEffect(() => {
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

    Object.entries(remoteParticipants).forEach(([id, p]) => {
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

  useEffect(() => {
    initialScreenshotDoneRef.current = false;
    hasEndedRef.current = false;
  }, [interviewId]);

  useEffect(() => {
    if (
      !interviewId ||
      !mediaPermission ||
      !localParticipant ||
      Object.keys(remoteParticipants || {}).length === 0
    ) {
      return;
    }

    if (screenshotIntervalRef.current) {
      clearInterval(screenshotIntervalRef.current);
    }

    if (!initialScreenshotDoneRef.current) {
      initialScreenshotDoneRef.current = true;
      setTimeout(() => {
        screenshotBtnRef.current?.click();
      }, 2000);
    }

    screenshotIntervalRef.current = setInterval(() => {
      screenshotBtnRef.current?.click();
    }, 30000);

    return () => {
      if (screenshotIntervalRef.current) {
        clearInterval(screenshotIntervalRef.current);
        screenshotIntervalRef.current = null;
      }
    };
  }, [interviewId, mediaPermission, localParticipant, remoteParticipants]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      void endConversationOnce();
      void destroyCallObject();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    void requestMediaPermission();

    if (APP_CONSTANTS.IS_LOCAL) {
      void addTestParticipants();
    }

    return () => {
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

        <LocalVideo />
      </Box>

      {mediaPermission && (
        <VideoCallControls
          callRef={callRef}
          audioDevices={audioDevices}
          videoDevices={videoDevices}
          handleEndConversation={endConversationOnce}
        />
      )}
    </Box>
  );
};

export default VideoCallPlayer;
