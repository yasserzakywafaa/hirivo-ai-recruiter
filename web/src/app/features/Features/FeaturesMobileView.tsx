"use client";

import { Box, Card, Typography, styled } from "@mui/material";

import { FeaturesItem } from "./Features";
import MuiChip from "@mui/material/Chip";
import { getFeaturesItems } from "./featuresConfig";

interface FeaturesMobileViewProps {
  selectedItemIndex: number;
  handleItemClick: (index: number) => void;
  selectedFeature: FeaturesItem;
}

interface ChipProps {
  selected?: boolean;
}

const Chip = styled(MuiChip)<ChipProps>(({ theme }) => ({
  variants: [
    {
      props: ({ selected }) => !!selected,
      style: {
        background:
          "linear-gradient(to bottom right, hsl(210, 98%, 48%), hsl(210, 98%, 35%))",
        color: "hsl(0, 0%, 100%)",
        borderColor: (theme.vars || theme).palette.primary.light,
        "& .MuiChip-label": {
          color: "hsl(0, 0%, 100%)",
        },
        ...theme.applyStyles("dark", {
          borderColor: (theme.vars || theme).palette.primary.dark,
        }),
      },
    },
  ],
}));

const FeaturesMobileView = ({
  selectedItemIndex,
  handleItemClick,
  selectedFeature,
}: FeaturesMobileViewProps) => {
  const featuresItems = getFeaturesItems();

  if (!featuresItems[selectedItemIndex]) {
    return null;
  }

  return (
    <Box
      sx={{
        display: { xs: "flex", sm: "none" },
        flexDirection: "column",
        gap: 2,
      }}
    >
      <Box sx={{ display: "flex", gap: 2, overflow: "auto" }}>
        {featuresItems.map(({ title }, index) => (
          <Chip
            size="medium"
            key={index}
            label={title}
            onClick={() => handleItemClick(index)}
            selected={selectedItemIndex === index}
          />
        ))}
      </Box>
      <Card variant="outlined">
        <Box
          sx={(theme) => ({
            mb: 2,
            backgroundSize: "contain",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            minHeight: 280,
            backgroundImage: "var(--featuresItems-imageLight)",
            ...theme.applyStyles("dark", {
              backgroundImage: "var(--featuresItems-imageDark)",
            }),
          })}
          style={
            featuresItems[selectedItemIndex]
              ? ({
                  "--featuresItems-imageLight":
                    featuresItems[selectedItemIndex].imageLight,
                  "--featuresItems-imageDark":
                    featuresItems[selectedItemIndex].imageDark,
                } as any)
              : {}
          }
        />
        <Box sx={{ px: 2, pb: 2 }}>
          <Typography
            gutterBottom
            sx={{ color: "text.primary", fontWeight: "medium" }}
          >
            {selectedFeature.title}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 1.5 }}>
            {selectedFeature.description}
          </Typography>
        </Box>
      </Card>
    </Box>
  );
};

export default FeaturesMobileView;
