"use client";

import * as React from "react";

import { Box, Button, Grid, Stack, TextField, Typography } from "@mui/material";

import { CreateCompanyData } from "@/src/lib/types/company";
import { CreateCompanyInitialState } from "./store/state";
import FileUpload from "../../shared/FileUpload/FileUpload";
import { FormEvent } from "react";
import { HexColorPicker } from "react-colorful";
import LoaderLogoDots from "../../shared/Loader/LoaderLogo/LoaderLogoDots";
import { Notify } from "@/src/components/shared/Notification/Notification";
import { getSlugFromText } from "@/src/lib/utils/stringUtils";
import { useDashboardCreateCompanyContext } from "./store/Provider";
import { useTranslations } from "next-intl";

interface ValidationErrors {
  name?: string;
  slug?: string;
}

interface CreateCompanyFormProps {
  onSubmit: (data: CreateCompanyData) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

const CreateCompanyForm = (props: CreateCompanyFormProps) => {
  const t = useTranslations("DASHBOARD.CREATE_COMPANY");
  const { onSubmit, onCancel, isLoading = false } = props;

  const {
    store: {
      state,
      setMainColor,
      setFormValues,
      resetFormValues,
      setErrors,
      setSelectedLogoFile,
      setLogoPreview,
    },
  } = useDashboardCreateCompanyContext();

  const handleLogoUpload = (file: File) => {
    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      alert("Please upload a valid image file (JPEG, PNG, GIF, or WebP)");
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      alert("File size must be less than 5MB");
      return;
    }

    // Create preview URL
    const previewUrl = URL.createObjectURL(file);

    // Update store
    setSelectedLogoFile(file);
    setLogoPreview(previewUrl);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormValues({
      ...state,
      [name]: value,
      slug: name === "name" ? getSlugFromText(value) : state.slug,
    });
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    if (!state.name || state.name.trim().length < 2) {
      newErrors.name = t("FORM.VALIDATION.NAME");
    }

    if (!state.slug || state.slug.trim().length < 2) {
      newErrors.slug = t("FORM.VALIDATION.SLUG");
    } else if (!/^[a-z0-9-]+$/.test(state.slug)) {
      newErrors.slug = t("FORM.VALIDATION.SLUG");
    }

    setErrors(newErrors as CreateCompanyInitialState["errors"]);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const submitData: CreateCompanyData = {
        name: state.name.trim(),
        slug: state.slug.trim(),
        mainColor: state.mainColor,
        website: state.website || undefined,
        description: state.description || undefined,
        logo: state.selectedLogoFile ? state.selectedLogoFile : undefined,
      };

      await onSubmit(submitData);

      // Reset form on success
      resetFormValues();
      setErrors({});
    } catch (error: any) {
      Notify({
        type: "error",
        content: error.message || t("FORM.VALIDATION.FAILED_TO_CREATE_COMPANY"),
      });
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
      }}
    >
      <Typography
        component="h2"
        variant="h5"
        sx={{ width: "100%", fontSize: "clamp(1.5rem, 8vw, 1.75rem)", mb: 2 }}
      >
        {t("FORM.TITLE")}
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ mb: 3, textAlign: "center" }}
      >
        {t("FORM.DESCRIPTION")}
      </Typography>

      <Box
        component="form"
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          height: "100%",
          width: "100%",
          gap: 5,
        }}
        onSubmit={handleSubmit}
      >
        <TextField
          required
          fullWidth
          id="name"
          name="name"
          variant="outlined"
          label={t("FORM.NAME")}
          disabled={isLoading}
          error={!!state.errors.name}
          helperText={state.errors.name}
          value={state.name}
          placeholder={t("FORM.NAME_HELPER_TEXT")}
          color={state.errors.name ? "error" : "primary"}
          slotProps={{
            inputLabel: {
              shrink: true,
            },
          }}
          onChange={handleInputChange}
        />

        <TextField
          id="slug"
          name="slug"
          required
          fullWidth
          variant="outlined"
          label={t("FORM.SLUG")}
          error={!!state.errors.slug}
          disabled={isLoading}
          value={state.slug}
          placeholder={t("FORM.SLUG_HELPER_TEXT")}
          color={state.errors.slug ? "error" : "primary"}
          helperText={state.errors.slug || t("FORM.SLUG_HELPER_TEXT")}
          slotProps={{
            inputLabel: {
              shrink: true,
            },
          }}
          onChange={handleInputChange}
        />

        <Grid
          container
          direction="row"
          justifyContent="space-between"
          flexWrap="wrap"
          spacing={4}
        >
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6 }}>
            <Stack spacing={2}>
              <Typography variant="body2" color="text.secondary">
                {t("FORM.LOGO")}
              </Typography>

              <FileUpload
                acceptedMimeTypes={[
                  "image/jpeg",
                  "image/png",
                  "image/gif",
                  "image/webp",
                ]}
                maxFileSize={5 * 1024 * 1024} // 5MB in bytes
                onFileRejected={() => {
                  alert(
                    "Please upload a valid image file (JPEG, PNG, GIF, or WebP)"
                  );
                }}
                onFileAccepted={handleLogoUpload}
              />
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6 }}>
            <Stack spacing={2}>
              <Typography variant="body2" color="text.secondary">
                {t("FORM.MAIN_COLOR")}
              </Typography>
              <Stack style={{ width: "100%" }}>
                <HexColorPicker
                  color={state.mainColor}
                  style={{ width: "100%" }}
                  onChange={(color) => setMainColor(color)}
                />

                <TextField
                  fullWidth
                  sx={{ mt: 2, fontSize: "1.2rem", fontWeight: "bold" }}
                  value={state.mainColor}
                  onChange={(e) => setMainColor(e.target.value)}
                  disabled={isLoading}
                />
              </Stack>
            </Stack>
          </Grid>
        </Grid>

        {/* <TextField
          fullWidth
          type="file"
          id="logo"
          name="logo"
          helperText={t("FORM.LOGO_HELPER_TEXT")}
          disabled={isLoading}
          inputProps={{
            accept: "image/*",
          }}
          variant="outlined"
          slotProps={{
            inputLabel: {
              shrink: true,
            },
          }}
          // helperText={t("FORM.LOGO_HELPER_TEXT")}
          onChange={handleFileUpload}
        /> */}

        <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
          <Button
            type="submit"
            fullWidth
            variant="contained"
            loading={isLoading}
            loadingPosition="center"
            loadingIndicator={<LoaderLogoDots />}
          >
            {t("FORM.CREATE_BUTTON")}
          </Button>
          {onCancel && (
            <Button
              type="button"
              fullWidth
              variant="outlined"
              disabled={isLoading}
              onClick={onCancel}
            >
              {t("FORM.CANCEL_BUTTON")}
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default CreateCompanyForm;
