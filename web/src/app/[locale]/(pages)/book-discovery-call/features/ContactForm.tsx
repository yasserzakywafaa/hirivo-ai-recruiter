"use client";

import { Box, Grid, TextField } from "@mui/material";

import { ActionButton } from "@yasserzakywafaa/client-core/web/motion";
import { useBookDiscoveryCallContext } from "../store/Provider";
import { useTranslations } from "next-intl";

const BookDiscoveryCallForm = () => {
  const t = useTranslations();
  const {
    store: { state },
    manager: {
      handleUpdateBookDiscoveryCallForm,
      handleSubmitBookDiscoveryCallForm,
    },
  } = useBookDiscoveryCallContext();

  const handleOnFieldChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    handleUpdateBookDiscoveryCallForm(name, value);
  };

  const handleSubmitClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    // Not valid yet: the browser points out the field.
    if (!event.currentTarget.form?.checkValidity()) return false;
    event.preventDefault();
    return handleSubmitBookDiscoveryCallForm(state.contactForm);
  };

  return (
    <Box
      component="form"
      sx={{ mt: { xs: 3, sm: 3, md: 0 }, position: "relative" }}
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <TextField
            required
            fullWidth
            name="name"
            label={t("BOOK_DISCOVERY_CALL.FORM.FIELDS.FIELD_NAME.LABEL")}
            placeholder={t(
              "BOOK_DISCOVERY_CALL.FORM.FIELDS.FIELD_NAME.PLACEHOLDER"
            )}
            slotProps={{
              inputLabel: {
                shrink: true,
              },
            }}
            value={state.contactForm.name}
            onChange={handleOnFieldChange}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField
            required
            fullWidth
            type="email"
            name="email"
            label={t("BOOK_DISCOVERY_CALL.FORM.FIELDS.FIELD_EMAIL.LABEL")}
            placeholder={t(
              "BOOK_DISCOVERY_CALL.FORM.FIELDS.FIELD_EMAIL.PLACEHOLDER"
            )}
            slotProps={{
              inputLabel: {
                shrink: true,
              },
            }}
            value={state.contactForm.email}
            onChange={handleOnFieldChange}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField
            required
            fullWidth
            name="companyName"
            label={t(
              "BOOK_DISCOVERY_CALL.FORM.FIELDS.FIELD_COMPANY_NAME.LABEL"
            )}
            placeholder={t(
              "BOOK_DISCOVERY_CALL.FORM.FIELDS.FIELD_COMPANY_NAME.PLACEHOLDER"
            )}
            slotProps={{
              inputLabel: {
                shrink: true,
              },
            }}
            value={state.contactForm.companyName}
            onChange={handleOnFieldChange}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField
            required
            fullWidth
            name="phoneNumber"
            label={t("BOOK_DISCOVERY_CALL.FORM.FIELDS.FIELD_PHONE.LABEL")}
            placeholder={t(
              "BOOK_DISCOVERY_CALL.FORM.FIELDS.FIELD_PHONE.PLACEHOLDER"
            )}
            slotProps={{
              inputLabel: {
                shrink: true,
              },
            }}
            value={state.contactForm.phoneNumber}
            onChange={handleOnFieldChange}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <ActionButton
            type="submit"
            variant="contained"
            onClick={handleSubmitClick}
          >
            {t("BOOK_DISCOVERY_CALL.FORM.SUBMIT")}
          </ActionButton>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BookDiscoveryCallForm;
