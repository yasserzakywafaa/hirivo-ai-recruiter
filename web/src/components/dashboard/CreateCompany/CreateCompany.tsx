import { Box, Paper, Typography } from "@mui/material";

import { CreateCompanyData } from "@/src/lib/types/company";
import CreateCompanyForm from "./CreateCompanyForm";
import { useDashboardCreateCompanyContext } from "./store/Provider";
import { useTranslations } from "next-intl";

interface CreateCompanyProps {
  onCompanyCreated?: () => void;
}

export const CreateCompany = (props: CreateCompanyProps) => {
  const { onCompanyCreated } = props;
  const t = useTranslations("DASHBOARD.CREATE_COMPANY");
  const {
    store: { state },
    manager: { handleCreateCompany },
  } = useDashboardCreateCompanyContext();

  const handleSubmit = async (data: CreateCompanyData): Promise<boolean> => {
    try {
      await handleCreateCompany(data);
      onCompanyCreated?.();
      return true;
    } catch (error) {
      // The manager has told the user; the form keeps what was typed.
      return false;
    }
  };

  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "200px",
          textAlign: "center",
        }}
      >
        <Typography variant="h5" component="h2" gutterBottom>
          {t("WELCOME_TITLE")}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
          {t("WELCOME_DESCRIPTION")}
        </Typography>
      </Box>

      <Paper
        sx={{
          padding: 4,
          maxWidth: { xs: "100%", sm: "40vw" },
          margin: "0 auto",
        }}
        elevation={2}
      >
        <CreateCompanyForm
          onSubmit={handleSubmit}
          isLoading={state.isFetching}
        />
      </Paper>
    </>
  );
};
