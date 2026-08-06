import "./LoaderLogo.scss";

import { Box, Stack, Typography } from "@mui/material";

import LoaderLogoDots from "./LoaderLogoDots";
import Logo from "../../Logo";

export enum LoaderLogoComponentNameEnum {
  MainPage = "MainPage",
}

interface LoaderLogoProps {
  message?: string;
  transparentBackground?: boolean;
  style?: React.CSSProperties;
}
const LoaderLogo = (props: LoaderLogoProps) => {
  const { message, style, transparentBackground } = props;

  return (
    <Stack spacing={4} className="loader-logo-wrapper ">
      <Box
        className={`loader-logo ${
          transparentBackground ? "transparent-background" : ""
        }`}
        sx={{ ...style }}
      >
        <Box className="loader-logo-background-layer" />
        <Logo
          variant="small"
          style={{ width: "80px", height: "80px", margin: "unset" }}
        />

        <LoaderLogoDots />

        {message && (
          <Typography variant="body1" className="loader-logo-message">
            {message}
          </Typography>
        )}
      </Box>
    </Stack>
  );
};

export default LoaderLogo;
