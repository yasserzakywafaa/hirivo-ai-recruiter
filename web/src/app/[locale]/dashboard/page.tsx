import { redirect } from "next/navigation";
import routes from "@/src/lib/application/routes";

export default function DashboardPage() {
  redirect(routes.dashboard.jobs.root);
}
