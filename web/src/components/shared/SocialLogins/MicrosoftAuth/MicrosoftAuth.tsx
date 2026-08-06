"use client";

import { Button, Typography } from "@mui/material";

import LoaderLogoDots from "../../Loader/LoaderLogo/LoaderLogoDots";
import MicrosoftIcon from "@mui/icons-material/Microsoft";
import { User } from "@/src/lib/types/user";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useMicrosoftAuthContext } from "./store/Provider";
import { useTranslations } from "next-intl";

interface MicrosoftAuthProps {
  connectButtonText?: string;
  disconnectButtonText?: string;
  withIcon?: boolean;
  isDisconnectButton?: boolean;
  authType?: MicrosoftAuthTypeEnum;
  invitationCode?: string;
  onConnectSuccessCallbackFn?: (response: { authUrl: string }) => void;
  onConnectFailureCallbackFn?: (error: any) => void;
  onDisconnectSuccessCallbackFn?: (response: User) => void;
  onDisconnectFailureCallbackFn?: (error: any) => void;
}

export enum MicrosoftAuthTypeEnum {
  LOGIN = "login",
  REGISTER = "register",
}

const MicrosoftAuth = (props: MicrosoftAuthProps) => {
  const t = useTranslations("COMPONENTS.MICROSOFT_AUTH");
  const {
    connectButtonText,
    disconnectButtonText,
    isDisconnectButton,
    withIcon = true,
    authType,
    invitationCode,
    onConnectSuccessCallbackFn,
    onConnectFailureCallbackFn,
    onDisconnectSuccessCallbackFn,
    onDisconnectFailureCallbackFn,
  } = props;
  const {
    store: {
      state: { isFetching },
    },
    manager: { handleInitiateMicrosoftAuth, handleDisconnectEmail },
  } = useMicrosoftAuthContext();

  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();

  const handleConnectButtonClick = async () => {
    try {
      const response: { authUrl: string } = await handleInitiateMicrosoftAuth(
        auth.user?._id,
        authType as MicrosoftAuthTypeEnum,
        invitationCode
      );

      if (onConnectSuccessCallbackFn) {
        onConnectSuccessCallbackFn(response);
      }
    } catch (error) {
      if (onConnectFailureCallbackFn) {
        onConnectFailureCallbackFn(error);
      }
    }
  };

  const handleDisconnectButtonClick = async () => {
    try {
      const response: User = await handleDisconnectEmail();

      if (onDisconnectSuccessCallbackFn) {
        onDisconnectSuccessCallbackFn(response);
      }
    } catch (error) {
      if (onDisconnectFailureCallbackFn) {
        onDisconnectFailureCallbackFn(error);
      }
    }
  };

  if (isDisconnectButton) {
    return (
      <Button
        color="error"
        variant="outlined"
        loading={isFetching}
        loadingIndicator={<LoaderLogoDots />}
        onClick={handleDisconnectButtonClick}
        sx={{
          ...(authType && {
            my: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
          }),
        }}
      >
        {withIcon && <MicrosoftIcon />}
        <Typography variant="body1" component="span" sx={{ mx: 2 }}>
          {disconnectButtonText || t("DISCONNECT_BUTTON")}
        </Typography>
      </Button>
    );
  }

  return (
    <>
      <Button
        variant="contained"
        loading={isFetching}
        loadingIndicator={<LoaderLogoDots />}
        onClick={handleConnectButtonClick}
        sx={{
          my: 0,
          gap: 2,
          ...(authType && {
            my: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
          }),
        }}
      >
        {withIcon && <MicrosoftIcon />}
        <Typography variant="body1" component="span" sx={{ mx: 0 }}>
          {connectButtonText || t("CONNECT_BUTTON")}
        </Typography>
      </Button>
    </>
  );
};

export default MicrosoftAuth;
