import { Metadata } from "next";
import { cookies } from "next/headers";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppAdminSidebar } from "@/components/app-admin-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { AdminLayoutWrapper } from "@/components/admin-layout-wrapper";

export const metadata: Metadata = {
  title: "Admin Dashboard - Explore Cambodia",
  description: "Manage your Explore Cambodia data",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const defaltClose = cookieStore.get("sidebar:state")?.value === "true";

  return (
    <AdminLayoutWrapper defaultOpen={defaltClose ? false : true}>
      {children}
    </AdminLayoutWrapper>
  );
}
