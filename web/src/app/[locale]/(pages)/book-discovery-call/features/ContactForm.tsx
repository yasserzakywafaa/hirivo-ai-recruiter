"use client";

import { Box, Button, Grid, TextField } from "@mui/material";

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

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    await handleSubmitBookDiscoveryCallForm(state.contactForm);
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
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
          <Button type="submit" variant="contained" loading={state.isFetching}>
            {t("BOOK_DISCOVERY_CALL.FORM.SUBMIT")}
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BookDiscoveryCallForm;
