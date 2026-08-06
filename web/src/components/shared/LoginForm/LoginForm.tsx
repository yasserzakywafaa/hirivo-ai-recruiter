"use client";

import * as React from "react";

import {
  Box,
  Button,
  Container,
  Divider,
  FormControl,
  FormLabel,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { FormEvent, useEffect, useState } from "react";
import GoogleAuth, {
  GoogleAuthTypeEnum,
} from "../SocialLogins/GoogleAuth/GoogleAuth";
import MicrosoftAuth, {
  MicrosoftAuthTypeEnum,
} from "../SocialLogins/MicrosoftAuth/MicrosoftAuth";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { AppWithGoogleAuthContextProvider } from "../SocialLogins/GoogleAuth/store/Provider";
import { AppWithMicrosoftAuthContextProvider } from "../SocialLogins/MicrosoftAuth/store/Provider";
import ForgotPasswordDialog from "./ForgotPasswordDialog";
import LoaderLogoDots from "../Loader/LoaderLogo/LoaderLogoDots";
import { Notify } from "@/src/components/shared/Notification/Notification";
import { handleLoginService } from "@/src/lib/services/auth/authService";
import routes from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useRegisterModalContext } from "../../Modals/RegisterModal/store/Provider";
import { useTranslations } from "next-intl";

interface FormValues {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface ValidationErrors {
  email?: string;
  password?: string;
}

interface LoginFormProps {
  toggleLoginModal?: () => void;
}

const LoginForm = (props: LoginFormProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations("AUTH.LOGIN_FORM");
  const tGoogleAuthType = useTranslations("COMPONENTS.GOOGLE_AUTH_TYPE");
  const tMicrosoftAuthType = useTranslations("COMPONENTS.MICROSOFT_AUTH_TYPE");
  const isLoginPage = pathname.includes(routes.auth.login);
  const [isForgetPasswordDialogOpen, setIsForgetPasswordDialogOpen] =
    useState(false);

  const [isLoading, setIsLoading] = React.useState(false);
  const [formValues, setFormValues] = useState<FormValues>({
    email: "",
    password: "",
    rememberMe: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});

  const {
    store: { handleToggleRegisterModal },
  } = useRegisterModalContext();

  const {
    manager: { handleSetAuthInfo },
  } = useApplicationContext();

  useEffect(() => {
    const token = searchParams.get("token");
    const error = searchParams.get("error");
    const provider = searchParams.get("provider") || "Google";

    if (error) {
      // Only show notification if we're on the login page to avoid infinite loops
      if (isLoginPage) {
        Notify({
          type: "error",
          content: `${provider} authentication failed`,
        });
      }
      // Remove error from URL to prevent re-triggering
      if (error && isLoginPage) {
        const newSearchParams = new URLSearchParams(searchParams.toString());
        newSearchParams.delete("error");
        newSearchParams.delete("provider");
        router.replace(`${pathname}?${newSearchParams.toString()}`);
      }
    } else if (token) {
      try {
        const base64Url = token.split(".")[1];
        const base64 = base64Url?.replace(/-/g, "+").replace(/_/g, "/");
        const jsonPayload = base64
          ? decodeURIComponent(
              window
                .atob(base64)
                .split("")
                .map(function (c) {
                  return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
                })
                .join("")
            )
          : "";
        const user = JSON.parse(jsonPayload);

        handleSetAuthInfo({
          isAuthenticated: true,
          user,
        });
        Notify({
          type: "success",
          content: `Welcome back ${user?.name?.givenName || ""}! 👋🏻`,
        });

        setTimeout(() => {
          router.push(routes.dashboard.root);
        }, 100);
      } catch (error) {
        console.error("Failed to process Google login:", error);
        Notify({
          type: "error",
          content: "Failed to process Google login",
        });
      }
    }
  }, [searchParams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, checked } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: name === "rememberMe" ? checked : value,
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    if (!formValues.email || !/\S+@\S+\.\S+/.test(formValues.email)) {
      newErrors.email = t("EMAIL_ERROR");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      const { isAuthenticated, user } = await handleLoginService(
        { email: formValues.email, password: formValues.password },
        {
          blockedUser: t("USER_BLOCKED_ERROR"),
          invalidEmailOrPassword: t("INVALID_EMAIL_OR_PASSWORD"),
        }
      );

      handleSetAuthInfo({
        isAuthenticated,
        user,
      });
      Notify({
        type: "success",
        content: `Welcome back ${user?.name.givenName}! 👋🏻`,
      });

      // Add a small delay to ensure session storage is set before navigation
      setTimeout(() => {
        router.push(routes.dashboard.root);
      }, 100);
    } catch (error: any) {
      Notify({
        type: "error",
        content: error.message || t("INVALID_EMAIL_OR_PASSWORD"),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleForgotPasswordDialog = () => {
    setIsForgetPasswordDialogOpen(!isForgetPasswordDialogOpen);
  };

  const handleRegisterClick = () => {
    if (isLoginPage) {
      router.push(routes.auth.register);
    } else {
      props.toggleLoginModal && props.toggleLoginModal();
      // setIsForgetPasswordDialogOpen(false);
      handleToggleRegisterModal();
    }
  };

  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Container
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Stack sx={{ marginTop: 8 }}>
        <AppWithGoogleAuthContextProvider>
          <GoogleAuth
            authType={GoogleAuthTypeEnum.LOGIN}
            connectButtonText={tGoogleAuthType("LOGIN")}
            withGmailScope={false}
          />
        </AppWithGoogleAuthContextProvider>

        <AppWithMicrosoftAuthContextProvider>
          <MicrosoftAuth
            authType={MicrosoftAuthTypeEnum.LOGIN}
            connectButtonText={tMicrosoftAuthType("LOGIN")}
          />
        </AppWithMicrosoftAuthContextProvider>
      </Stack>

      <Divider sx={{ mt: 2, width: "100%" }}>OR</Divider>

      <Box
        component="form"
        onSubmit={handleSubmit}
        noValidate
        sx={{
          display: "flex",
          flexDirection: "column",
          marginY: 2,
          width: "100%",
          gap: 2,
        }}
      >
        <FormControl>
          <FormLabel htmlFor="email">{t("EMAIL_LABEL")}</FormLabel>
          <TextField
            error={!!errors.email}
            helperText={errors.email}
            id="email"
            type="email"
            name="email"
            disabled={isLoading}
            value={formValues.email}
            onChange={handleInputChange}
            placeholder={t("EMAIL_PLACEHOLDER")}
            autoComplete="email"
            autoFocus
            required
            fullWidth
            variant="outlined"
            color={errors.email ? "error" : "primary"}
          />
        </FormControl>
        <FormControl>
          <FormLabel htmlFor="password">{t("PASSWORD_LABEL")}</FormLabel>
          <TextField
            error={!!errors.password}
            helperText={errors.password}
            name="password"
            disabled={isLoading}
            value={formValues.password}
            onChange={handleInputChange}
            placeholder={t("PASSWORD_PLACEHOLDER")}
            type={showPassword ? "text" : "password"}
            id="password"
            autoComplete="current-password"
            required
            fullWidth
            variant="outlined"
            color={errors.password ? "error" : "primary"}
            slotProps={{
              input: {
                endAdornment: (
                  <Box
                    component="span"
                    onClick={handleTogglePasswordVisibility}
                    sx={{
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      color: "text.secondary",
                      mx: 1,
                      "&:hover": {
                        color: "primary.main",
                      },
                    }}
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </Box>
                ),
              },
            }}
          />
        </FormControl>

        <Button
          type="submit"
          fullWidth
          variant="contained"
          loading={isLoading}
          loadingIndicator={<LoaderLogoDots />}
          loadingPosition="center"
        >
          {t("LOGIN_BUTTON")}
        </Button>

        <Button
          component="button"
          type="button"
          onClick={handleToggleForgotPasswordDialog}
          variant="text"
          sx={{ alignSelf: "center" }}
        >
          {t("FORGOT_PASSWORD")}
        </Button>
      </Box>

      <Divider sx={{ width: "100%", mb: 2 }}></Divider>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Typography sx={{ textAlign: "center" }}>
          {t("NO_ACCOUNT")}{" "}
          <Button
            variant="text"
            sx={{ alignSelf: "center" }}
            onClick={handleRegisterClick}
          >
            {t("REGISTER_LINK")}
          </Button>
        </Typography>
      </Box>

      <ForgotPasswordDialog
        open={isForgetPasswordDialogOpen}
        handleClose={handleToggleForgotPasswordDialog}
      />
    </Container>
  );
};

export default LoginForm;
