"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/navbar";

export function ConditionalNavbar() {
  const pathname = usePathname();

  // Don't show navbar on admin pages or user auth pages
  if (
    pathname?.startsWith("/admin") ||
    pathname === "/user/login" ||
    pathname === "/user/register" ||
    pathname === "/user/signin" ||
    pathname === "/user/signup"
  ) {
    return null;
  }

  return <Navbar />;
}
