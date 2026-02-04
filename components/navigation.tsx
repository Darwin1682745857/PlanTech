"use client";

import { useState, useEffect } from "react";
import { Menu, X, Languages, User, Settings, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/lib/language-context";
import { QuickLogin } from "@/components/quick-login";
import Link from "next/link";

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const [user, setUser] = useState<{
    email: string;
    name: string;
    role: string;
  } | null>(null);

  useEffect(() => {
    // Check if user is logged in
    const userStr = localStorage.getItem("user");
    if (userStr) {
      setUser(JSON.parse(userStr));
    }
  }, []);

  const handleLogout = async () => {
    try {
      // Call logout API to clear cookies
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      localStorage.removeItem("user");
      setUser(null);
      window.location.href = "/";
    } catch (error) {
      console.error("Logout error:", error);
      localStorage.removeItem("user");
      setUser(null);
      window.location.href = "/";
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center gap-2">
            <Link href="/" className="hover:opacity-80 transition-opacity">
              <h1 className="text-2xl font-serif font-bold text-foreground tracking-tight cursor-pointer">
                {t("nav.brand")}
              </h1>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <a
              href="#destinations"
              className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
            >
              {t("nav.destinations")}
            </a>
            <a
              href="#about"
              className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
            >
              {t("nav.experiences")}
            </a>
            <Link
              href="/plan"
              className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
            >
              {t("nav.planTrip")}
            </Link>
            <button
              onClick={() => setLanguage(language === "en" ? "km" : "en")}
              className="flex items-center gap-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
              aria-label="Switch language"
            >
              <Languages size={18} />
              <span>{language === "en" ? "ខ្មែរ" : "EN"}</span>
            </button>

            {/* Admin Dashboard Button - Only for Admin Users */}
            {user?.role === "admin" && (
              <Link href="/admin">
                <Button
                  variant="default"
                  size="sm"
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <Shield className="mr-2 h-4 w-4" />
                  Admin Dashboard
                </Button>
              </Link>
            )}

            {/* User Menu / Login Icon */}
            {!user ? (
              <QuickLogin />
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-foreground/80 hover:text-foreground hover:bg-foreground/5"
                    aria-label="User menu"
                  >
                    <User size={20} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5 text-sm font-semibold">
                    {user.name || user.email}
                  </div>
                  <div className="px-2 py-1 text-xs text-muted-foreground">
                    {user.email}
                  </div>
                  <DropdownMenuSeparator />
                  {user.role === "admin" && (
                    <>
                      <DropdownMenuItem asChild className="cursor-pointer">
                        <Link href="/admin" className="flex items-center">
                          <Settings className="mr-2 h-4 w-4" />
                          Admin Panel
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer text-red-600"
                  >
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-foreground"
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-border/50">
            <div className="flex flex-col gap-4">
              <a
                href="#destinations"
                className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
              >
                {t("nav.destinations")}
              </a>
              <a
                href="#about"
                className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
              >
                {t("nav.experiences")}
              </a>
              <Link
                href="/plan"
                className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
              >
                {t("nav.planTrip")}
              </Link>
              <button
                onClick={() => setLanguage(language === "en" ? "km" : "en")}
                className="flex items-center gap-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
              >
                <Languages size={18} />
                <span>{language === "en" ? "ខ្មែរ" : "English"}</span>
              </button>

              {/* Quick Login for Testing - Mobile */}
              {!user && (
                <div className="w-full">
                  <QuickLogin />
                </div>
              )}

              {/* Admin Dashboard Button - Mobile */}
              {user?.role === "admin" && (
                <Link href="/admin" className="w-full">
                  <Button
                    variant="default"
                    size="sm"
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                  >
                    <Shield className="mr-2 h-4 w-4" />
                    Admin Dashboard
                  </Button>
                </Link>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-foreground/80 hover:text-foreground hover:bg-foreground/5 w-full gap-2 justify-start"
                  >
                    <User size={16} />
                    {user ? user.name || t("nav.account") : t("nav.account")}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-full">
                  {user ? (
                    <>
                      <div className="px-2 py-1.5 text-sm font-semibold">
                        {user.name || user.email}
                      </div>
                      <div className="px-2 py-1 text-xs text-muted-foreground">
                        {user.email}
                      </div>
                      <DropdownMenuSeparator />
                      {user.role === "admin" && (
                        <>
                          <DropdownMenuItem asChild className="cursor-pointer">
                            <Link href="/admin" className="flex items-center">
                              <Settings className="mr-2 h-4 w-4" />
                              Admin Panel
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                        </>
                      )}
                      <DropdownMenuItem
                        onClick={handleLogout}
                        className="cursor-pointer text-red-600"
                      >
                        Logout
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem className="cursor-pointer">
                        {t("nav.signIn")}
                      </DropdownMenuItem>
                      <DropdownMenuItem className="cursor-pointer">
                        {t("nav.signUp")}
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
