"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import routes from "@/src/lib/application/routes";

const AdminPage = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace(routes.dashboard.admin.users.root);
  }, [router]);

  return null;
};

export default AdminPage;
