"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  MapPin,
  Route,
  Star,
  Calendar,
  FileText,
  Users,
  BarChart3,
  Settings,
  LogOut,
  ChevronDown,
  User2,
  Image as ImageIcon,
  Landmark,
  Ticket,
  HelpCircle,
  MessageSquare,
  MessageCircle,
  CreditCard,
  Sparkles,
  HomeIcon,
  LayoutGrid,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Navigation items
const navigationItems = [
  {
    title: "Dashboard",
    url: "/admin",
    icon: LayoutGrid,
  },
  {
    title: "Destinations",
    url: "/admin/destinations",
    icon: MapPin,
  },
  // {
  //   title: "Attractions",
  //   url: "/admin/attractions",
  //   icon: Landmark,
  // },
  {
    title: "Tours",
    url: "/admin/tours",
    icon: Route,
  },
  {
    title: "Experiences",
    url: "/admin/experiences",
    icon: Star,
  },
  {
    title: "Bookings",
    url: "/admin/bookings",
    icon: Calendar,
  },
  {
    title: "Payments",
    url: "/admin/payments",
    icon: CreditCard,
  },
  {
    title: "Reviews",
    url: "/admin/reviews",
    icon: MessageSquare,
  },
  // {
  //   title: "Chat Support",
  //   url: "/admin/chat",
  //   icon: MessageCircle,
  // },
  {
    title: "Promo Codes",
    url: "/admin/promo-codes",
    icon: Ticket,
  },
  // {
  //   title: "FAQs",
  //   url: "/admin/faqs",
  //   icon: HelpCircle,
  // },
  {
    title: "Blogs",
    url: "/admin/blogs",
    icon: FileText,
  },
  {
    title: "Banners",
    url: "/admin/banners",
    icon: Sparkles,
  },
  {
    title: "Gallery",
    url: "/admin/gallery",
    icon: ImageIcon,
  },
  {
    title: "Users",
    url: "/admin/users",
    icon: Users,
  },
  // {
  //   title: "Analytics",
  //   url: "/admin/analytics",
  //   icon: BarChart3,
  // },
  //   {
  //     title: "Settings",
  //     url: "/admin/settings",
  //     icon: Settings,
  //   },
];

export function AppAdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { state } = useSidebar();

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/admin/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              tooltip={{
                children: "Explore Cambodia",
                hidden: state !== "collapsed",
              }}
            >
              <Link href="/admin">
                <div className="flex h-8 w-8 items-center justify-center">
                  {/* <Image
                    src="/my logo/32x32 logo .png"
                    alt="Explore Cambodia"
                    width={56}
                    height={56}
                    className="h-24 w-24 object-contain items-center"
                    priority
                  /> */}
                  <HomeIcon className="h-4 w-4" width={8} height={8} />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">
                    Explore Cambodia
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    Admin Panel
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => {
                const isActive = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                    >
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                  tooltip={{
                    children: "Admin User",
                    hidden: state !== "collapsed",
                  }}
                >
                  <User2 className="size-5" />
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">Admin User</span>
                    <span className="truncate text-xs">admin@cambodia.com</span>
                  </div>
                  <ChevronDown className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                side="bottom"
                align="end"
                sideOffset={4}
              >
                <DropdownMenuItem asChild>
                  <Link href="/admin/settings">
                    <Settings className="mr-2 size-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 size-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
