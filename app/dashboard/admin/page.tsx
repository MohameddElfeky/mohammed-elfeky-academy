import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { AdminConsole } from "@/components/AdminConsole";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!["admin", "teacher"].includes(user.role)) {
    redirect("/dashboard/student");
  }

  return <AdminConsole userRole={user.role} userName={user.name} />;
}
