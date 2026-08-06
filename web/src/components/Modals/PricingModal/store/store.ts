import { PricingModalInitialState, getPricingModalInitialState } from "./state";
import {
  PricingModalOriginator,
  PricingModalOriginatorEnum,
  PricingModalVariant,
  PricingModalVariantEnum,
} from "../PricingModal";

import { useState } from "react";

export interface PricingModalStore {
  state: PricingModalInitialState;
  togglePricingModal: (
    variant?: PricingModalVariant,
    originator?: PricingModalOriginator
  ) => void;
  setVariant: (variant: PricingModalVariant) => void;
}

const usePricingModalStore = (): PricingModalStore => {
  const initialState = getPricingModalInitialState();
  const [state, setState] = useState<PricingModalInitialState>(initialState);

  const togglePricingModal = (
    variant: PricingModalVariant = PricingModalVariantEnum.Pricing,
    originator: PricingModalOriginator = PricingModalOriginatorEnum.DashboardBilling
  ) => {
    setState((prevState) => ({
      ...prevState,
      isVisible: !prevState.isVisible,
      variant,
      originator,
    }));
  };

  const setVariant = (variant: PricingModalVariant) => {
    setState((prevState) => ({
      ...prevState,
      variant,
    }));
  };

  return {
    state,
    togglePricingModal,
    setVariant,
  };
};

export default usePricingModalStore;
