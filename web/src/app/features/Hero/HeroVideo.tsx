"use client";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { useCallback } from "react";
import { useDemoContext } from "../../[locale]/(pages)/demo/store/Provider";
import { useTranslations } from "next-intl";

const HeroVideo = () => {
  const t = useTranslations();
  const {
    store: {
      state: {
        videoInterview: { conversation },
      },
    },
  } = useDemoContext();

  const isConversationActive = conversation?.status === "active";
  const videoSrc = isConversationActive ? (null as any) : APP_CONSTANTS.HERO_VIDEO;

  const renderVideo = useCallback(() => {
    return (
      <video
        key={isConversationActive ? "active" : "inactive"}
        loop
        muted
        autoPlay
        playsInline
        controls={false}
        preload="metadata" // or "auto" or "none"
        poster="/images/characters/olivia_character.png"
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          top: 0,
          left: 0,
          objectFit: "cover",
          pointerEvents: "none",
        }}
      >
        {
          <source
            // Hide source if conversation is active to be able to capture screenshot
            // For security reasons, browsers do not allow capturing CORS assets
            hidden={isConversationActive}
            src={videoSrc}
            type="video/mp4"
          />
        }
        {t("HERO.NO_VIDEO_SUPPORT")}
      </video>
    );
  }, [isConversationActive]);

  return renderVideo();
};

export default HeroVideo;
