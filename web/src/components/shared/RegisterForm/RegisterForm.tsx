"use client";

import * as React from "react";

import { Container, Stack } from "@mui/material";
import MicrosoftAuth, {
  MicrosoftAuthTypeEnum,
} from "../SocialLogins/MicrosoftAuth/MicrosoftAuth";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { AppWithGoogleAuthContextProvider } from "../SocialLogins/GoogleAuth/store/Provider";
import { AppWithMicrosoftAuthContextProvider } from "../SocialLogins/MicrosoftAuth/store/Provider";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import GoogleAuth from "../SocialLogins/GoogleAuth/GoogleAuth";
import { GoogleAuthTypeEnum } from "../SocialLogins/GoogleAuth/GoogleAuth";
import LoaderLogoDots from "../Loader/LoaderLogo/LoaderLogoDots";
import { Notify } from "@/src/components/shared/Notification/Notification";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { handleRegisterService } from "@/src/lib/services/auth/authService";
import routes from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useEffect } from "react";
import { useLoginModalContext } from "../../Modals/LoginModal/store/Provider";
import { useTranslations } from "next-intl";

interface FormValues {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  invitationCode?: string;
}

interface ValidationErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  invitationCode?: string;
}

interface RegisterFormProps {
  toggleRegisterModal?: () => void;
}

const RegisterForm = (props: RegisterFormProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations("AUTH.REGISTER_FORM");
  const tGoogleAuthType = useTranslations("COMPONENTS.GOOGLE_AUTH_TYPE");
  const isRegisterPage = pathname.includes(routes.auth.register);
  const tMicrosoftAuthType = useTranslations("COMPONENTS.MICROSOFT_AUTH_TYPE");
  const [isLoading, setIsLoading] = React.useState(false);
  const [formValues, setFormValues] = React.useState<FormValues>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<ValidationErrors>({});

  const {
    store: { handleToggleLoginModal },
  } = useLoginModalContext();

  const {
    manager: { handleSetAuthInfo },
  } = useApplicationContext();

  useEffect(() => {
    const token = searchParams.get("token");
    const error = searchParams.get("error");
    const provider = searchParams.get("provider") || "Google";

    if (error) {
      // Only show notification if we're on the register page to avoid infinite loops
      if (isRegisterPage) {
        Notify({
          type: "error",
          content: `${provider} registration failed`,
        });
      }
      // Remove error from URL to prevent re-triggering
      if (error && isRegisterPage) {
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
          content: `Welcome ${user?.name?.givenName || ""}! 👋🏻`,
        });

        setTimeout(() => {
          router.push(routes.dashboard.root);
        }, 100);
      } catch (error) {
        console.error("Failed to process Google registration:", error);
        Notify({
          type: "error",
          content: "Failed to process Google registration",
        });
      }
    }
  }, [searchParams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === "invitationCode") {
      setFormValues((prev) => ({
        ...prev,
        [name]: value.toUpperCase(),
      }));
    } else {
      setFormValues((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    if (!formValues.firstName || formValues.firstName.length < 1) {
      newErrors.firstName = t("FIRST_NAME_ERROR");
    }

    if (!formValues.lastName || formValues.lastName.length < 1) {
      newErrors.lastName = t("LAST_NAME_ERROR");
    }

    if (!formValues.email || !/\S+@\S+\.\S+/.test(formValues.email)) {
      newErrors.email = t("EMAIL_ERROR");
    }

    // const passwordRegex =
    //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    // if (!formValues.password || !passwordRegex.test(formValues.password)) {
    //   newErrors.password = t("PASSWORD_ERROR");
    // }

    if (
      !formValues.confirmPassword ||
      formValues.password !== formValues.confirmPassword
    ) {
      newErrors.confirmPassword = t("CONFIRM_PASSWORD_ERROR");
    }

    if (
      errors.invitationCode &&
      errors.invitationCode === `${t("INVITATION_CODE_ERROR")} 🤔`
    ) {
      newErrors.invitationCode = errors.invitationCode;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOnBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === "invitationCode" && value) {
      const validInvitationCode = APP_CONSTANTS.INVITATION_CODES.find(
        (code) =>
          code.isActive && code.code.toUpperCase() === value.toUpperCase()
      );

      if (!validInvitationCode) {
        setErrors((prev) => ({
          ...prev,
          invitationCode: `${t("INVITATION_CODE_ERROR")} 🤔`,
        }));
        return;
      } else {
        setErrors((prev) => ({
          ...prev,
          invitationCode: `${t("INVITATION_CODE_VALID")} 🎉`,
        }));
      }
    } else {
      setErrors((prev) => ({
        ...prev,
        invitationCode: undefined,
      }));
    }
  };

  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleToggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      const { isAuthenticated, user } = await handleRegisterService({
        firstName: formValues.firstName,
        lastName: formValues.lastName,
        email: formValues.email,
        password: formValues.password,
        confirmPassword: formValues.confirmPassword,
        invitationCode: formValues.invitationCode,
      });

      handleSetAuthInfo({
        isAuthenticated,
        user,
      });
      Notify({
        type: "success",
        content: `Welcome ${user?.name.givenName}! 👋🏻`,
      });

      router.push(routes.dashboard.root);
    } catch (error: any) {
      Notify({
        type: "error",
        content: error || "Registration failed!",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginClick = () => {
    if (isRegisterPage) {
      router.push(routes.auth.login);
    } else {
      props.toggleRegisterModal && props.toggleRegisterModal();
      handleToggleLoginModal();
    }
  };

  const renderInvitationCodeField = () => {
    return (
      <FormControl fullWidth>
        <FormLabel htmlFor="invitationCode">
          {t("INVITATION_CODE_LABEL")}
        </FormLabel>
        <TextField
          fullWidth
          id="invitationCode"
          name="invitationCode"
          disabled={isLoading}
          autoComplete="invitationCode"
          value={formValues.invitationCode}
          helperText={errors.invitationCode}
          placeholder={t("INVITATION_CODE_PLACEHOLDER")}
          onBlur={handleOnBlur}
          onChange={handleInputChange}
        />
      </FormControl>
    );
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
      <Stack sx={{ marginTop: 0 }}>
        <AppWithGoogleAuthContextProvider>
          <GoogleAuth
            authType={GoogleAuthTypeEnum.REGISTER}
            connectButtonText={tGoogleAuthType("REGISTER")}
            withGmailScope={false}
            invitationCode={formValues.invitationCode}
          />
        </AppWithGoogleAuthContextProvider>

        <AppWithMicrosoftAuthContextProvider>
          <MicrosoftAuth
            authType={MicrosoftAuthTypeEnum.REGISTER}
            connectButtonText={tMicrosoftAuthType("REGISTER")}
            invitationCode={formValues.invitationCode}
          />
        </AppWithMicrosoftAuthContextProvider>

        {renderInvitationCodeField()}
      </Stack>

      <Divider sx={{ mt: 2, width: "100%" }}>OR</Divider>

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: "flex",
          flexDirection: "column",
          marginY: 4,
          width: "100%",
          gap: 2,
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          gap={2}
          width="100%"
          justifyContent="space-between"
        >
          <FormControl fullWidth>
            <FormLabel htmlFor="firstName" required>
              {t("FIRST_NAME_LABEL")}
            </FormLabel>
            <TextField
              autoComplete="firstName"
              name="firstName"
              required
              fullWidth
              id="firstName"
              disabled={isLoading}
              value={formValues.firstName}
              onChange={handleInputChange}
              placeholder={t("FIRST_NAME_PLACEHOLDER")}
              error={!!errors.firstName}
              helperText={errors.firstName}
              color={errors.firstName ? "error" : "primary"}
            />
          </FormControl>

          <FormControl fullWidth>
            <FormLabel htmlFor="lastName" required>
              {t("LAST_NAME_LABEL")}
            </FormLabel>
            <TextField
              autoComplete="lastName"
              name="lastName"
              required
              fullWidth
              id="lastName"
              disabled={isLoading}
              value={formValues.lastName}
              onChange={handleInputChange}
              placeholder={t("LAST_NAME_PLACEHOLDER")}
              error={!!errors.lastName}
              helperText={errors.lastName}
              color={errors.lastName ? "error" : "primary"}
            />
          </FormControl>
        </Stack>

        <FormControl>
          <FormLabel htmlFor="email" required>
            {t("EMAIL_LABEL")}
          </FormLabel>
          <TextField
            required
            fullWidth
            id="email"
            placeholder={t("EMAIL_PLACEHOLDER")}
            name="email"
            disabled={isLoading}
            value={formValues.email}
            onChange={handleInputChange}
            autoComplete="email"
            variant="outlined"
            error={!!errors.email}
            helperText={errors.email}
            color={errors.email ? "error" : "primary"}
          />
        </FormControl>

        <FormControl>
          <FormLabel htmlFor="password" required>
            {t("PASSWORD_LABEL")}
          </FormLabel>
          <TextField
            required
            fullWidth
            name="password"
            placeholder={t("PASSWORD_PLACEHOLDER")}
            type={showPassword ? "text" : "password"}
            id="password"
            disabled={isLoading}
            value={formValues.password}
            onChange={handleInputChange}
            autoComplete="new-password"
            variant="outlined"
            error={!!errors.password}
            helperText={errors.password}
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

        <FormControl>
          <FormLabel htmlFor="confirmPassword" required>
            {t("CONFIRM_PASSWORD_LABEL")}
          </FormLabel>
          <TextField
            required
            fullWidth
            name="confirmPassword"
            placeholder={t("CONFIRM_PASSWORD_PLACEHOLDER")}
            type={showConfirmPassword ? "text" : "password"}
            id="confirmPassword"
            disabled={isLoading}
            value={formValues.confirmPassword}
            onChange={handleInputChange}
            autoComplete="new-password"
            variant="outlined"
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword}
            color={errors.confirmPassword ? "error" : "primary"}
            slotProps={{
              input: {
                endAdornment: (
                  <Box
                    component="span"
                    onClick={handleToggleConfirmPasswordVisibility}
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
                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </Box>
                ),
              },
            }}
          />
        </FormControl>

        {renderInvitationCodeField()}

        <Button
          type="submit"
          fullWidth
          variant="contained"
          loading={isLoading}
          loadingIndicator={<LoaderLogoDots />}
        >
          {t("REGISTER_BUTTON")}
        </Button>
      </Box>

      <Divider sx={{ width: "100%", mb: 2 }}></Divider>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Typography sx={{ textAlign: "center" }}>
          {t("ALREADY_HAVE_ACCOUNT")}{" "}
          <Button
            variant="text"
            sx={{ alignSelf: "center" }}
            onClick={handleLoginClick}
          >
            {t("LOGIN_LINK")}
          </Button>
        </Typography>
      </Box>
    </Container>
  );
};

export default RegisterForm;
