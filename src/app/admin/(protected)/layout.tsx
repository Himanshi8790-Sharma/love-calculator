import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getServerAdminSession } from "@/lib/adminServerAuth";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getServerAdminSession();
  if (!admin) {
    redirect("/admin/login/");
  }

  return <AdminShell initialAdmin={admin}>{children}</AdminShell>;
}
