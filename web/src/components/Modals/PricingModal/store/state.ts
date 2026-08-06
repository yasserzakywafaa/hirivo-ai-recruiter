import {
  PricingModalOriginator,
  PricingModalOriginatorEnum,
  PricingModalVariant,
  PricingModalVariantEnum,
} from "../PricingModal";

export interface PricingModalInitialState {
  isVisible: boolean;
  variant: PricingModalVariant;
  originator: PricingModalOriginator;
}

export const getPricingModalInitialState = (): PricingModalInitialState => {
  return {
    isVisible: false,
    variant: PricingModalVariantEnum.Pricing,
    originator: PricingModalOriginatorEnum.DashboardBilling,
  };
};
