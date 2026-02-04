"use client";

import { usePathname } from "next/navigation";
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

interface AdminLayoutWrapperProps {
  children: React.ReactNode;
  defaultOpen: boolean;
}

// Map routes to page names
const getPageName = (pathname: string): string => {
  const routes: { [key: string]: string } = {
    "/admin": "Dashboard",
    "/admin/destinations": "Destinations",
    "/admin/tours": "Tours",
    "/admin/experiences": "Experiences",
    "/admin/bookings": "Bookings",
    "/admin/blogs": "Blogs",
    "/admin/users": "Users",
    "/admin/analytics": "Analytics",
    "/admin/settings": "Settings",
    "/admin/gallery": "Gallery",
    "/admin/attractions": "Attractions",
    "/admin/reviews": "Reviews",
    "/admin/payments": "Payments",
    "/admin/promo-codes": "Promo Codes",
    "/admin/faqs": "FAQs",
    "/admin/banners": "Banners",
  };

  return routes[pathname] || "Dashboard";
};

export function AdminLayoutWrapper({
  children,
  defaultOpen,
}: AdminLayoutWrapperProps) {
  const pathname = usePathname();

  // Don't show sidebar on login page
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const currentPage = getPageName(pathname);
  const isHomePage = pathname === "/admin";

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppAdminSidebar />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="/admin">
                  Explore Cambodia Admin
                </BreadcrumbLink>
              </BreadcrumbItem>
              {!isHomePage && (
                <>
                  <BreadcrumbSeparator className="hidden md:block" />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{currentPage}</BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="flex-1 overflow-auto">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
