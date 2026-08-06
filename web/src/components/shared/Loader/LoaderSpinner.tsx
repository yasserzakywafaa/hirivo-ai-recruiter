import "./LoaderSpinner.scss";

import { CircularProgress, Stack, Typography } from "@mui/material";

export enum LoaderComponentNameEnum {
  MainPage = "MainPage",
}

interface LoaderSpinnerProps {
  message?: string;
  style?: React.CSSProperties;
  position?: "absolute" | "fixed";
  loaderComponentName?: string;
}
const LoaderSpinner = (props: LoaderSpinnerProps) => {
  const { message, style, position } = props;

  return (
    <Stack
      spacing={4}
      style={{
        ...style,
        position,
      }}
      className="loader-spinner-wrapper"
    >
      <CircularProgress color="primary" sx={{ mr: "2rem" }} />

      {message && (
        <Typography variant="h6" color="var(--white-color)">
          {message}
        </Typography>
      )}
    </Stack>
  );
};

export default LoaderSpinner;
