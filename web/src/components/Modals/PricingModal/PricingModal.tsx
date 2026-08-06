import { Button } from "@mui/material";
import { Close } from "@mui/icons-material";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import { Pricing } from "@/src/components/shared/Pricing/Pricing";
import PricingTable from "../../shared/Pricing/PricingTable";
import { Topup } from "@/src/components/shared/Pricing/Topup";
import { useDeviceSize } from "@/src/lib/hooks";
import { usePricingModalContext } from "./store/Provider";
import { useTranslations } from "next-intl";

export type PricingModalVariant =
  | PricingModalVariantEnum.Pricing
  | PricingModalVariantEnum.Topup;

export enum PricingModalVariantEnum {
  Pricing = "pricing",
  Topup = "topup",
}

export type PricingModalOriginator =
  PricingModalOriginatorEnum.DashboardBilling;

export enum PricingModalOriginatorEnum {
  DashboardBilling = "dashboardBilling",
}

export const PricingModal = () => {
  const t = useTranslations();
  const {
    store: { state, togglePricingModal },
  } = usePricingModalContext();

  const { isDesktop, isTablet, isMobile } = useDeviceSize();
  const isTopup = state.variant === PricingModalVariantEnum.Topup;
  const isPricing = state.variant === PricingModalVariantEnum.Pricing;

  const onCloseModal = (
    event: {},
    reason: "backdropClick" | "escapeKeyDown"
  ) => {
    if (reason && reason === "backdropClick") return;

    handleCloseModal();
  };

  const handleCloseModal = () => {
    togglePricingModal();
  };

  return (
    <>
      <Dialog
        maxWidth={isTopup ? "lg" : "xl"}
        scroll="paper"
        fullWidth={true}
        open={state.isVisible}
        onClose={onCloseModal}
      >
        <DialogContent sx={{ position: "relative" }}>
          {/* {state.isVisible && !prices.length && (
            <LoaderLogo
              style={{
                position: "absolute",
              }}
            />
          )} */}

          {isPricing && (
            <>
              {isDesktop && <PricingTable />}
              {(isTablet || isMobile) && <Pricing />}
            </>
          )}

          {isTopup && <Topup />}
        </DialogContent>

        <DialogActions>
          <Button
            size="small"
            type="button"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
            color="primary"
            aria-label="close"
            variant="contained"
            onClick={handleCloseModal}
          >
            <Close />
            {t("COMPONENTS.PRICING.CLOSE")}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
