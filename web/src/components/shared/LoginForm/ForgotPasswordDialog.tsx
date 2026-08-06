import * as React from "react";

import {
  Box,
  FormControl,
  FormLabel,
  TextField,
  Typography,
} from "@mui/material";
import { Notify, ToastTypes } from "../Notification/Notification";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useEffect, useState } from "react";

import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import LoaderLogo from "@/src/components/shared/Loader/LoaderLogo/LoaderLogo";
import { useLocale } from "next-intl";
import { useTranslations } from "next-intl";

interface ForgotPasswordProps {
  open: boolean;
  handleClose: () => void;
}

interface FormValues {
  email: string;
  password: string;
  confirmPassword: string;
}

interface FormErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
}

interface UserInfo {
  userId: string;
  email: string;
}

const ForgotPasswordDialog = (props: ForgotPasswordProps) => {
  const { open, handleClose } = props;
  const locale = useLocale();
  const isRTL = locale === "ar";
  const t = useTranslations("AUTH.FORGOT_PASSWORD");

  // State management
  const [isLoading, setIsLoading] = useState(false);
  const [showPasswordField, setShowPasswordField] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formValues, setFormValues] = useState<FormValues>({
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Toggle password visibility functions
  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleToggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  // Input change handler
  const handleInputChange =
    (field: keyof FormValues) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setFormValues((prev) => ({ ...prev, [field]: value }));

      // Clear error when user starts typing
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  // Check if user exists
  const handleCheckIfUserExists = async (
    email: string
  ): Promise<UserInfo | null> => {
    try {
      const response = await fetch(
        `${END_POINTS.AUTH.CHECK_USER_EXISTS(email)}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const results = await response.json();
      setUserInfo(results.results);
      setErrorMessage(null);
      return results.results;
    } catch (error) {
      console.error("❌ Error checking if user exists:", error);
      setErrorMessage("User not found");
      return null;
    }
  };

  const handleCheckUserExists = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    if (!formValues.email.trim()) {
      setErrorMessage(t("EMAIL_REQUIRED"));
      setIsLoading(false);
      return;
    }

    try {
      const user = await handleCheckIfUserExists(formValues.email);
      if (user && user.userId && user.email) {
        setUserInfo(user);
        setShowPasswordField(true);
      } else {
        setShowPasswordField(false);
        setErrorMessage(t("USER_NOT_FOUND"));
      }
    } catch (error) {
      console.error("❌ Error checking if user exists:", error);
      setErrorMessage(t("GENERAL_ERROR"));
    } finally {
      setIsLoading(false);
    }
  };

  // Reset password
  const handleResetPassword = async (
    userId: string,
    email: string,
    password: string,
    confirmPassword: string
  ) => {
    try {
      const response = await fetch(
        `${END_POINTS.AUTH.CHANGE_PASSWORD(userId)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            newPassword: password,
            confirmPassword,
          }),
        }
      );

      const results = await response.json();

      if (response.ok) {
        return { success: true, message: results.message };
      } else {
        return {
          success: false,
          message: results.message || t("PASSWORD_CHANGED_FAILED"),
        };
      }
    } catch (error) {
      console.error("❌ Error resetting password:", error);
      return { success: false, message: t("GENERAL_ERROR") };
    }
  };

  // Form validation
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formValues.email.trim()) {
      newErrors.email = t("EMAIL_REQUIRED");
    } else if (!/\S+@\S+\.\S+/.test(formValues.email)) {
      newErrors.email = t("INVALID_EMAIL");
    }

    if (showPasswordField) {
      if (!formValues.password.trim()) {
        newErrors.password = t("PASSWORD_REQUIRED");
      }

      if (!formValues.confirmPassword.trim()) {
        newErrors.confirmPassword = t("CONFIRM_PASSWORD_REQUIRED");
      } else if (formValues.password !== formValues.confirmPassword) {
        newErrors.confirmPassword = t("PASSWORDS_DONT_MATCH");
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Form submission
  const handleOnSubmit = async () => {
    if (!validateForm() || !userInfo) {
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Step 2: Reset password
      const result = await handleResetPassword(
        userInfo.userId,
        userInfo.email,
        formValues.password,
        formValues.confirmPassword
      );

      if (result.success) {
        setErrorMessage(null);

        Notify({
          type: ToastTypes.Success,
          content: t("PASSWORD_CHANGED_SUCCESS"),
        });

        handleCloseDialog();
      } else {
        setErrorMessage(result.message);
      }
    } catch (error) {
      setErrorMessage(t("GENERAL_ERROR"));
    } finally {
      setIsLoading(false);
    }
  };

  // Reset form when dialog closes
  const handleCloseDialog = () => {
    handleResetState();
    handleClose();
  };

  const handleResetState = () => {
    setFormValues({ email: "", password: "", confirmPassword: "" });
    setErrors({});
    setErrorMessage(null);
    setShowPasswordField(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setIsLoading(false);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      handleResetState();
    };
  }, []);

  return (
    <Dialog
      maxWidth="sm"
      scroll="paper"
      fullWidth={true}
      open={open}
      onClose={handleCloseDialog}
    >
      <DialogContent sx={{ position: "relative", p: 3 }}>
        {isLoading && (
          <LoaderLogo style={{ position: "absolute", zIndex: 1 }} />
        )}

        <DialogTitle sx={{ p: 0, mb: 2 }}>
          <Typography variant="h6" fontWeight="bold" color="primary">
            {t("TITLE")}
          </Typography>
        </DialogTitle>

        <Box
          component="form"
          onSubmit={handleOnSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        >
          <DialogContentText sx={{ mb: 2 }}>
            {showPasswordField
              ? t("ENTER_NEW_PASSWORD_DESCRIPTION")
              : t("ENTER_EMAIL_DESCRIPTION")}
          </DialogContentText>

          {/* {errorMessage && (
            <Typography color="error" variant="body2" sx={{ mb: 1 }}>
              {errorMessage}
            </Typography>
          )} */}

          <FormControl>
            <FormLabel htmlFor="email" required>
              {t("EMAIL_LABEL")}
            </FormLabel>
            <TextField
              id="email"
              type="email"
              name="email"
              placeholder={t("EMAIL_PLACEHOLDER")}
              autoComplete="email"
              autoFocus
              required
              fullWidth
              variant="outlined"
              disabled={isLoading}
              value={formValues.email}
              onChange={handleInputChange("email")}
              error={!!errors.email || !!errorMessage}
              helperText={errors.email || errorMessage}
            />
          </FormControl>

          {showPasswordField && (
            <>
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
                  onChange={handleInputChange("password")}
                  autoComplete="new-password"
                  variant="outlined"
                  error={!!errors.password}
                  helperText={errors.password}
                  slotProps={{
                    input: {
                      [isRTL ? "startAdornment" : "endAdornment"]: (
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
                  onChange={handleInputChange("confirmPassword")}
                  autoComplete="new-password"
                  variant="outlined"
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword}
                  slotProps={{
                    input: {
                      [isRTL ? "startAdornment" : "endAdornment"]: (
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
                          {showConfirmPassword ? (
                            <VisibilityOff />
                          ) : (
                            <Visibility />
                          )}
                        </Box>
                      ),
                    },
                  }}
                />
              </FormControl>
            </>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ pb: 3, px: 3 }}>
        <Button onClick={handleCloseDialog} disabled={isLoading}>
          {t("CANCEL")}
        </Button>

        {showPasswordField && (
          <Button
            variant="contained"
            type="submit"
            disabled={isLoading}
            onClick={handleOnSubmit}
          >
            {t("RESET_PASSWORD")}
          </Button>
        )}

        {!showPasswordField && (
          <Button
            variant="contained"
            type="submit"
            disabled={isLoading}
            onClick={handleCheckUserExists}
          >
            {t("CONTINUE")}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ForgotPasswordDialog;
