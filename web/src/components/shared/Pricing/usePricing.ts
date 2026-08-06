import { Price, Product } from "@/src/lib/types/payment";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { PricingModalOriginatorEnum } from "../../Modals/PricingModal/PricingModal";
import { SubscriptionPlanEnum } from "@/src/lib/types/user";
import { getCurrencySymbol } from "@/src/lib/utils/getCurrencySymbol";
import routes from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDashboardBillingContext } from "@/src/app/[locale]/dashboard/(pages)/billing/store/Provider";
import { usePaymentContext } from "../Payment/store/Provider";
import { usePricingModalContext } from "@/src/components/Modals/PricingModal/store/Provider";
import { useRegisterModalContext } from "@/src/components/Modals/RegisterModal/store/Provider";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

interface SubscriptionPlanProps {
  title: SubscriptionPlanEnum;
  subheader?: string;
  product?: Product;
  features: string[];
  buttonText: string;
  buttonDisabled?: boolean;
  buttonVariant: "text" | "outlined" | "contained";
  buttonAction?: () => void;
}

interface SubscriptionPlanTableProps {
  title: SubscriptionPlanEnum;
  subheader?: string;
  type: SubscriptionPlanEnum;
  product?: Product;
  features: { [key: string]: string | number | boolean | undefined };
  buttonText: string;
  buttonDisabled?: boolean;
  buttonVariant: "text" | "outlined" | "contained";
  buttonAction?: () => void;
}

export const usePricing = () => {
  const router = useRouter();
  const t = useTranslations();
  const {
    store: {
      state: {
        auth: { user, isAuthenticated },
        userType: {
          isFreeUser,
          isBasicUser,
          isStandardUser,
          isGrowthUser,
          isEnterpriseUser,
        },
      },
    },
    manager: { handleIsFetching },
  } = useApplicationContext();

  const {
    store: {
      state: { products, prices },
      setIsTopupFetching,
    },
    manager: { handleCreateCheckoutSession, handleCreateTopupInvoice },
  } = usePaymentContext();
  const {
    manager: { setUp: setUpDashboardBilling },
  } = useDashboardBillingContext();

  const {
    store: {
      state: { isVisible: isPricingModalVisible, originator },
      togglePricingModal,
    },
  } = usePricingModalContext();
  const {
    store: { handleToggleRegisterModal },
  } = useRegisterModalContext();

  const mapProductToMonthlyPlan = (plan: SubscriptionPlanEnum) => {
    const planName = plan.toLocaleLowerCase();

    const currentPlan = products.find((product) => {
      const productName = product.name.toLocaleLowerCase();
      if (
        productName.includes(planName) &&
        product.prices.find(
          (price: Price) => price.recurring?.interval === "month"
        )
      ) {
        return product;
      } else return;
    });

    return currentPlan;
  };

  const mapProductToYearlyPlan = (plan: SubscriptionPlanEnum) => {
    const currentPlan = products.find((product) => {
      if (
        product.name.toLocaleLowerCase().includes(plan) &&
        product.prices.find(
          (price: Price) => price.recurring?.interval === "year"
        )
      ) {
        return product;
      } else return;
    });

    return currentPlan;
  };

  const getMonthlyPlan = (plan: SubscriptionPlanEnum) => {
    return mapProductToMonthlyPlan(plan);
  };

  const getYearlyPlan = (plan: SubscriptionPlanEnum) => {
    return mapProductToYearlyPlan(plan);
  };

  const getPrice = (product: Product) => {
    const currentProductPrices = product.prices.flatMap((price) => price.id);

    const monthlyPrice = prices.find(
      (price: Price) =>
        currentProductPrices.includes(price.id) &&
        price.recurring?.interval === "month"
    )?.unit_amount;

    const yearlyPrice = prices.find(
      (price: Price) =>
        currentProductPrices.includes(price.id) &&
        price.recurring?.interval === "year"
    )?.unit_amount;

    const monthly = monthlyPrice ? monthlyPrice / 100 : 0;
    const yearly = yearlyPrice ? yearlyPrice / 100 : 0;

    return {
      monthly,
      yearly,
    };
  };

  const getCurrency = (plan: SubscriptionPlanEnum) => {
    const currency = prices.find(
      (price: Price) => price.id === getMonthlyPlan(plan)?.default_price
    )?.currency;

    return getCurrencySymbol(currency);
  };

  const handleOnSubscribeClick = async (
    subscriptionPlan: SubscriptionPlanEnum
  ) => {
    if (
      !isAuthenticated &&
      subscriptionPlan !== SubscriptionPlanEnum.Enterprise
    ) {
      handleToggleRegisterModal();
      return;
    }

    switch (subscriptionPlan) {
      case SubscriptionPlanEnum.Basic:
        try {
          handleIsFetching(true);
          const isUpgrade = false;
          const defaultPriceId = products.find((prod: Product) => {
            const prodName = prod.name.toLocaleLowerCase();
            const planName = SubscriptionPlanEnum.Basic.toLocaleLowerCase();

            return prodName.includes(planName);
          })?.default_price;
          const currentPriceObject = prices.find(
            (price: Price) => price.id === defaultPriceId
          );

          if (!defaultPriceId || !currentPriceObject) return;

          await handleCreateCheckoutSession(
            `${defaultPriceId}`,
            currentPriceObject,
            SubscriptionPlanEnum.Basic,
            user,
            isUpgrade
          );
        } catch (error) {
          console.error("Error:>>", error);
        } finally {
          handleIsFetching(false);
          isPricingModalVisible && togglePricingModal();
        }
        return;

      case SubscriptionPlanEnum.Standard:
        try {
          handleIsFetching(true);
          const isUpgrade = isBasicUser;
          const defaultPriceId = products.find((prod: Product) => {
            const prodName = prod.name.toLocaleLowerCase();
            const planName = SubscriptionPlanEnum.Standard.toLocaleLowerCase();

            return prodName.includes(planName);
          })?.default_price;
          const currentPriceObject = prices.find(
            (price: Price) => price.id === defaultPriceId
          );

          if (!defaultPriceId || !currentPriceObject) return;

          await handleCreateCheckoutSession(
            `${defaultPriceId}`,
            currentPriceObject,
            SubscriptionPlanEnum.Standard,
            user,
            isUpgrade
          );
        } catch (error) {
          console.error("Error:>>", error);
        } finally {
          handleIsFetching(false);
          isPricingModalVisible && togglePricingModal();
        }
        return;

      case SubscriptionPlanEnum.Growth:
        try {
          handleIsFetching(true);
          const isUpgrade = isBasicUser || isStandardUser;
          const defaultPriceId = products.find((prod: Product) => {
            const prodName = prod.name.toLocaleLowerCase();
            const planName = SubscriptionPlanEnum.Growth.toLocaleLowerCase();

            return prodName.includes(planName);
          })?.default_price;
          const currentPriceObject = prices.find(
            (price: Price) => price.id === defaultPriceId
          );

          if (!defaultPriceId || !currentPriceObject) return;

          await handleCreateCheckoutSession(
            `${defaultPriceId}`,
            currentPriceObject,
            SubscriptionPlanEnum.Growth,
            user,
            isUpgrade
          );
        } catch (error) {
          console.error("Error:>>", error);
        } finally {
          handleIsFetching(false);
          isPricingModalVisible && togglePricingModal();
        }
        return;

      case SubscriptionPlanEnum.Enterprise:
        router.push(routes.bookDiscoveryCall);
        isPricingModalVisible && togglePricingModal();
        return;

      default:
        return;
    }
  };

  const getButtonText = (plan: SubscriptionPlanEnum) => {
    switch (plan) {
      case SubscriptionPlanEnum.Free:
        if (!isAuthenticated) return "Start Free Trial";
        if (isFreeUser) return "Current Plan";
        else return "";

      case SubscriptionPlanEnum.Basic:
        if (!isAuthenticated) return "Start Free Trial";
        if (isFreeUser) return "Subscribe";
        if (isBasicUser) return "Current Plan";
        if (
          !isBasicUser &&
          (isStandardUser || isGrowthUser || isEnterpriseUser)
        )
          return "";
        else return "Start Free Trial";

      case SubscriptionPlanEnum.Standard:
        if (!isAuthenticated) return "Start Free Trial";
        if (isFreeUser) return "Subscribe";
        if (isBasicUser) return "Upgrade";
        if (!isStandardUser && (isGrowthUser || isEnterpriseUser)) return "";
        else return "Current Plan";

      case SubscriptionPlanEnum.Growth:
        if (!isAuthenticated) return "Start Free Trial";
        if (isFreeUser) return "Subscribe";
        if (isBasicUser || isStandardUser) return "Upgrade";
        if (isBasicUser || isStandardUser) return "Upgrade";
        if (isEnterpriseUser) return "";
        else return "Current Plan";

      case SubscriptionPlanEnum.Enterprise:
        if (!isAuthenticated) return "Contact Sales";
        if (!isEnterpriseUser) return "Contact Sales";
        else return "Current Plan";

      default:
        return "Upgrade";
    }
  };

  const handleOnTopupClick = async (minutes: number) => {
    if (!isAuthenticated) {
      handleToggleRegisterModal();
      return;
    }

    switch (minutes) {
      case 20:
        try {
          setIsTopupFetching(true);
          await handleCreateTopupInvoice(minutes, 10, user);
          isPricingModalVisible && togglePricingModal();
          if (originator === PricingModalOriginatorEnum.DashboardBilling) {
            setUpDashboardBilling();
          }
        } catch (error) {
          throw error;
        } finally {
          setIsTopupFetching(false);
        }
        break;
      case 50:
        try {
          setIsTopupFetching(true);
          await handleCreateTopupInvoice(minutes, 25, user);
          isPricingModalVisible && togglePricingModal();
          if (originator === PricingModalOriginatorEnum.DashboardBilling) {
            setUpDashboardBilling();
          }
        } catch (error) {
          throw error;
        } finally {
          setIsTopupFetching(false);
        }
        break;
      case 100:
        try {
          setIsTopupFetching(true);
          await handleCreateTopupInvoice(minutes, 50, user);
          isPricingModalVisible && togglePricingModal();
          if (originator === PricingModalOriginatorEnum.DashboardBilling) {
            setUpDashboardBilling();
          }
        } catch (error) {
          throw error;
        } finally {
          setIsTopupFetching(false);
        }
        break;
      default:
        return;
    }
  };

  // Top-up options for display
  const topUpOptions = [
    {
      minutes: 20,
      price: 10, // 20 * $0.50
      label: t("COMPONENTS.PRICING.TOPUP_OPTIONS.20_MINUTES.LABEL"),
      description: t("COMPONENTS.PRICING.TOPUP_OPTIONS.20_MINUTES.DESCRIPTION"),
      buttonText: t("COMPONENTS.PRICING.TOPUP_OPTIONS.20_MINUTES.BUTTON_TEXT"),
      buttonAction: () => handleOnTopupClick(20),
    },
    {
      minutes: 50,
      price: 25, // 50 * $0.50
      label: t("COMPONENTS.PRICING.TOPUP_OPTIONS.50_MINUTES.LABEL"),
      description: t("COMPONENTS.PRICING.TOPUP_OPTIONS.50_MINUTES.DESCRIPTION"),
      buttonText: t("COMPONENTS.PRICING.TOPUP_OPTIONS.50_MINUTES.BUTTON_TEXT"),
      buttonAction: () => handleOnTopupClick(50),
    },
    {
      minutes: 100,
      price: 50, // 100 * $0.50
      label: t("COMPONENTS.PRICING.TOPUP_OPTIONS.100_MINUTES.LABEL"),
      description: t(
        "COMPONENTS.PRICING.TOPUP_OPTIONS.100_MINUTES.DESCRIPTION"
      ),
      buttonText: t("COMPONENTS.PRICING.TOPUP_OPTIONS.100_MINUTES.BUTTON_TEXT"),
      buttonAction: () => handleOnTopupClick(100),
    },
  ];

  const plans: SubscriptionPlanProps[] = [
    {
      title: SubscriptionPlanEnum.Basic,
      subheader: "For hiring one or two talents every now and then.",
      product: getMonthlyPlan(SubscriptionPlanEnum.Basic),
      features: [
        "Unlimited job posts",
        `Up to ${APP_CONSTANTS.MAX_CANDIDATES_LIMIT_BASIC} candidates`,
        `${APP_CONSTANTS.MAX_MINUTES_LIMIT_BASIC} minutes of AI conversational video`,
        "AI based candidates scoring",
        "Custom pre screening questions",
        "Email integration",
        "Calendar integration",
        "Powerful CV parsing",
        "Brand customization",
        "1 user only",
      ],
      buttonDisabled: isBasicUser,
      buttonText: getButtonText(SubscriptionPlanEnum.Basic),
      buttonVariant: "contained",
      buttonAction: () => handleOnSubscribeClick(SubscriptionPlanEnum.Basic),
    },
    {
      title: SubscriptionPlanEnum.Standard,
      subheader: "For busy managers making a few hires every now and then.",
      product: getMonthlyPlan(SubscriptionPlanEnum.Standard),
      features: [
        "Unlimited job posts",
        "Unlimited candidates",
        `${APP_CONSTANTS.MAX_MINUTES_LIMIT_STANDARD} minutes of AI conversational video`,
        "AI based candidates scoring",
        "Custom pre screening questions",
        "Email integration",
        "Calendar integration",
        "Powerful CV parsing",
        "Brand customization",
        "1 user only",
      ],
      buttonDisabled: isStandardUser,
      buttonText: getButtonText(SubscriptionPlanEnum.Standard),
      buttonVariant: "contained",
      buttonAction: () => handleOnSubscribeClick(SubscriptionPlanEnum.Standard),
    },
    {
      title: SubscriptionPlanEnum.Growth,
      subheader: "For recruiting teams who hire every month.",
      product: getMonthlyPlan(SubscriptionPlanEnum.Growth),
      features: [
        "Unlimited job posts",
        "Unlimited candidates",
        `${APP_CONSTANTS.MAX_MINUTES_LIMIT_GROWTH} minutes of AI conversational video`,
        "AI based candidates scoring",
        "Custom pre screening questions",
        "Email integration",
        "Calendar integration",
        "Powerful CV parsing",
        "Brand customization",
        "ATS integration",
        "Open API access",
        "Unlimited users",
      ],
      buttonDisabled: isGrowthUser,
      buttonText: getButtonText(SubscriptionPlanEnum.Growth),
      buttonVariant: "contained",
      buttonAction: () => handleOnSubscribeClick(SubscriptionPlanEnum.Growth),
    },
    {
      title: SubscriptionPlanEnum.Enterprise,
      subheader: "For scaling businesses, and enterprises.",
      product: getMonthlyPlan(SubscriptionPlanEnum.Enterprise),
      features: [
        "100% whitelabeled",
        "Allocated minutes of AI conversational video",
        "Top tier support",
        "Scaling discounts",
        "Dedicated account manager",
        "Custom integration",
        "All languages supported",
        "Custom replicas",
        "Custom workflow",
        "Custom everything (features, users, integrations, and more)",
      ],
      buttonDisabled: isEnterpriseUser,
      buttonText: getButtonText(SubscriptionPlanEnum.Enterprise),
      buttonVariant: "contained",
      buttonAction: () =>
        handleOnSubscribeClick(SubscriptionPlanEnum.Enterprise),
    },
  ];

  const plansForTable: SubscriptionPlanTableProps[] = [
    {
      title: t(
        "COMPONENTS.PRICING.PACKAGES.BASIC.TITLE"
      ) as SubscriptionPlanEnum,
      subheader: t("COMPONENTS.PRICING.PACKAGES.BASIC.DESCRIPTION"),
      product: getMonthlyPlan(SubscriptionPlanEnum.Basic),
      type: SubscriptionPlanEnum.Basic,
      features: {
        "Unlimited job posts": true,
        "Candidates limit": APP_CONSTANTS.MAX_CANDIDATES_LIMIT_BASIC,
        "AI conversational video (minutes)":
          APP_CONSTANTS.MAX_MINUTES_LIMIT_BASIC,
        "AI based candidates scoring": true,
        "Custom pre screening questions": true,
        "Email integration": true,
        "Calendar integration": true,
        "Powerful CV parsing": true,
        "Brand customization": true,
        "ATS integration": false,
        "Open API access": false,
        "Users limit": 1,

        "100% whitelabeled": false,
        "Allocated minutes of AI conversational video": false,
        "Top tier support": false,
        "Scaling discounts": false,
        "Dedicated account manager": false,
        "Custom integration": false,
        "All languages supported": false,
        "Custom replicas": false,
        "Custom workflow": false,
      },
      buttonDisabled: isBasicUser,
      buttonText: getButtonText(SubscriptionPlanEnum.Basic),
      buttonVariant: "contained",
      buttonAction: () => handleOnSubscribeClick(SubscriptionPlanEnum.Basic),
    },
    {
      title: t(
        "COMPONENTS.PRICING.PACKAGES.STANDARD.TITLE"
      ) as SubscriptionPlanEnum,
      subheader: t("COMPONENTS.PRICING.PACKAGES.STANDARD.DESCRIPTION"),
      product: getMonthlyPlan(SubscriptionPlanEnum.Standard),
      type: SubscriptionPlanEnum.Standard,
      features: {
        "Unlimited job posts": true,
        "Candidates limit": "Unlimited",
        "AI conversational video (minutes)":
          APP_CONSTANTS.MAX_MINUTES_LIMIT_STANDARD,
        "AI based candidates scoring": true,
        "Custom pre screening questions": true,
        "Email integration": true,
        "Calendar integration": true,
        "Powerful CV parsing": true,
        "Brand customization": true,
        "ATS integration": false,
        "Open API access": false,
        "Users limit": 1,

        "100% whitelabeled": false,
        "Allocated minutes of AI conversational video": false,
        "Top tier support": false,
        "Scaling discounts": false,
        "Dedicated account manager": false,
        "Custom integration": false,
        "All languages supported": false,
        "Custom replicas": false,
        "Custom workflow": false,
      },
      buttonDisabled: isStandardUser,
      buttonText: getButtonText(SubscriptionPlanEnum.Standard),
      buttonVariant: "contained",
      buttonAction: () => handleOnSubscribeClick(SubscriptionPlanEnum.Standard),
    },
    {
      title: t(
        "COMPONENTS.PRICING.PACKAGES.GROWTH.TITLE"
      ) as SubscriptionPlanEnum,
      subheader: t("COMPONENTS.PRICING.PACKAGES.GROWTH.DESCRIPTION"),
      product: getMonthlyPlan(SubscriptionPlanEnum.Growth),
      type: SubscriptionPlanEnum.Growth,
      features: {
        "Unlimited job posts": true,
        "Candidates limit": "Unlimited",
        "AI conversational video (minutes)":
          APP_CONSTANTS.MAX_MINUTES_LIMIT_GROWTH,
        "AI based candidates scoring": true,
        "Custom pre screening questions": true,
        "Email integration": true,
        "Calendar integration": true,
        "Powerful CV parsing": true,
        "Brand customization": true,
        "ATS integration": true,
        "Open API access": true,
        "Users limit": "Unlimited",

        "100% whitelabeled": false,
        "Allocated minutes of AI conversational video": false,
        "Top tier support": false,
        "Scaling discounts": false,
        "Dedicated account manager": false,
        "Custom integration": false,
        "All languages supported": false,
        "Custom replicas": false,
        "Custom workflow": false,
      },
      buttonDisabled: isGrowthUser,
      buttonText: getButtonText(SubscriptionPlanEnum.Growth),
      buttonVariant: "contained",
      buttonAction: () => handleOnSubscribeClick(SubscriptionPlanEnum.Growth),
    },
    {
      title: t(
        "COMPONENTS.PRICING.PACKAGES.ENTERPRISE.TITLE"
      ) as SubscriptionPlanEnum,
      subheader: t("COMPONENTS.PRICING.PACKAGES.ENTERPRISE.DESCRIPTION"),
      product: getMonthlyPlan(SubscriptionPlanEnum.Enterprise),
      type: SubscriptionPlanEnum.Enterprise,
      features: {
        "Unlimited job posts": "Custom",
        "Candidates limit": "Custom",
        "AI conversational video (minutes)": "Custom",
        "AI based candidates scoring": "Custom",
        "Custom pre screening questions": "Custom",
        "Email integration": "Custom",
        "Calendar integration": "Custom",
        "Powerful CV parsing": "Custom",
        "Brand customization": "Custom",
        "ATS integration": "Custom",
        "Open API access": "Custom",
        "Users limit": "Custom",

        "100% whitelabeled": true,
        "Allocated minutes of AI conversational video": true,
        "Top tier support": true,
        "Scaling discounts": true,
        "Dedicated account manager": true,
        "Custom integration": true,
        "All languages supported": true,
        "Custom replicas": true,
        "Custom workflow": true,
      },
      buttonDisabled: isEnterpriseUser,
      buttonText: getButtonText(SubscriptionPlanEnum.Enterprise),
      buttonVariant: "contained",
      buttonAction: () =>
        handleOnSubscribeClick(SubscriptionPlanEnum.Enterprise),
    },
  ];

  return {
    topUpOptions,
    plans,
    plansForTable,
    prices,
    getPrice,
    getCurrency,
    getMonthlyPlan,
    getYearlyPlan,
  };
};
