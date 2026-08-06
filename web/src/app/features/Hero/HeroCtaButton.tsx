"use client";

import { Button } from "@mui/material";
import routes from "@/src/lib/application/routes";
import { useRouter } from "next/navigation";

const HeroCtaButton = ({ label }: { label: string }) => {
  const router = useRouter();

  const handleOnCtaClick = (
    event: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => {
    event.preventDefault();
    router.push(routes.tryDemo);
  };

  return (
    <Button
      size="large"
      color="primary"
      LinkComponent="a"
      variant="contained"
      sx={{ minWidth: "fit-content", textTransform: "none" }}
      onClick={handleOnCtaClick}
    >
      {label}
    </Button>
  );
};

export default HeroCtaButton;
