"use client";

import { useEffect, useState } from "react";

import { Alert } from "@mui/material";
import { useSearchParams } from "next/navigation";

// import { useTranslations } from "next-intl";

const PaymentStatusAlert = () => {
  //   const t = useTranslations();
  const searchParams = useSearchParams();
  const [paymentAlert, setPaymentAlert] = useState<{
    show: boolean;
    severity: "success" | "warning" | "info" | "error";
    message: string;
  } | null>(null);

  const handlePaymentStatusAlert = (
    paymentStatus: string | null,
    sessionId: string | null,
    invoiceId: string | null
  ) => {
    if (!paymentStatus || !sessionId || !invoiceId) return;

    if (paymentStatus === "success") {
      setPaymentAlert({
        show: true,
        severity: "success",
        message:
          "Payment completed successfully! Your billing info has been updated.",
      });
    } else if (paymentStatus === "cancel") {
      setPaymentAlert({
        show: true,
        severity: "warning",
        message: "Payment was cancelled. Your billing info remains unchanged.",
      });
    } else {
      setPaymentAlert({
        show: true,
        severity: "info",
        message: `Payment status: ${paymentStatus}`,
      });
    }
  };

  //   const handleGetCheckoutSessionData = async (sessionId: string) => {};

  useEffect(() => {
    const paymentStatus = searchParams.get("paymentStatus");
    const sessionId = searchParams.get("sessionId");
    const invoiceId = searchParams.get("invoiceId");

    handlePaymentStatusAlert(paymentStatus, sessionId, invoiceId);
  }, [searchParams]);

  if (!paymentAlert) return null;

  return (
    <Alert severity={paymentAlert.severity} sx={{ mb: 3 }}>
      {paymentAlert.message}
    </Alert>
  );
};

export default PaymentStatusAlert;
