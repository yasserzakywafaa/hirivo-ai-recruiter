import "./LoaderLogo.scss";

import { Box } from "@mui/material";

export enum LoaderLogoComponentNameEnum {
  MainPage = "MainPage",
}

interface LoaderLogoProps {
  style?: React.CSSProperties;
}
const LoaderLogoDots = (props: LoaderLogoProps) => {
  return (
    <Box className="loader-logo-dots" sx={{ ...props.style }}>
      <span></span>
      <span></span>
      <span></span>
    </Box>
  );
};

export default LoaderLogoDots;
