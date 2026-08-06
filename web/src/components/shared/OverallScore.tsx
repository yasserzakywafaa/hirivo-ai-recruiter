"use client";

import { Box, CircularProgress, Typography, useTheme } from "@mui/material";

interface OverallScoreProps {
  size?: number;
  overallScore: number;
  displayTotalScore?: boolean;
}

const OverallScore = (props: OverallScoreProps) => {
  const { overallScore = 0, size = 200, displayTotalScore = true } = props;
  const theme = useTheme();

  const fontSizes = {
    size: size * 1.5,
    scoreFontSize: size * 0.2,
    overallFontSize: size * 0.15,
  };

  return (
    <Box
      sx={{
        position: "relative",
        flexDirection: "column",
        alignItems: "center",
        border: overallScore === 0 ? "1px solid #ececec" : "none",
        borderRadius: "50%",
      }}
    >
      <Box sx={{ position: "relative", display: "inline-flex" }}>
        <svg
          width={size}
          height={size}
          style={{ transform: "rotate(180deg)", position: "absolute" }}
        >
          <defs>
            <linearGradient
              id="progress-gradient"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
              // gradientTransform="rotate(100)"
            >
              <stop offset="0%" stopColor={theme.palette.success.main} />
              <stop offset="20%" stopColor={theme.palette.success.main} />
              <stop offset="40%" stopColor={theme.palette.success.main} />
              <stop offset="60%" stopColor={theme.palette.warning.main} />
              <stop offset="80%" stopColor={theme.palette.warning.main} />
              <stop offset="100%" stopColor={theme.palette.error.main} />
            </linearGradient>
          </defs>
        </svg>
        <CircularProgress
          size={size}
          thickness={3}
          variant="determinate"
          value={overallScore * 1.0005}
          sx={{ "svg circle": { stroke: "url(#progress-gradient)" } }}
        />
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: "absolute",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography
            component="div"
            color="primary"
            sx={{
              fontSize: displayTotalScore
                ? fontSizes.scoreFontSize
                : fontSizes.scoreFontSize * 2.2,
            }}
          >
            {overallScore}
          </Typography>
          <Typography
            variant="body1"
            component="div"
            color="text.secondary"
            sx={{ fontSize: fontSizes.overallFontSize }}
          >
            {displayTotalScore ? "/ 100" : ""}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default OverallScore;
