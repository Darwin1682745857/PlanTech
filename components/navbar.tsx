"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "./ui/button";
import {
  Heart,
  LogOut,
  Calendar,
  ChevronDown,
  Menu,
  Settings,
  User,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [wishlistCount, setWishlistCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: "Destinations", href: "/destinations" },
    { name: "Experiences", href: "/experiences" },
    { name: "Tours", href: "/tours" },
    { name: "Blogs", href: "/blogs" },
  ];

  useEffect(() => {
    checkAuth();
    updateWishlistCount();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "userEmail" || e.key === "userName" || e.key === null) {
        checkAuth();
      }
      if (e.key === "wishlist" || e.key === null) {
        updateWishlistCount();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("authChange", checkAuth);
    window.addEventListener("wishlistChange", updateWishlistCount);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("authChange", checkAuth);
      window.removeEventListener("wishlistChange", updateWishlistCount);
    };
  }, []);

  const updateWishlistCount = () => {
    try {
      // Only show wishlist count if user is authenticated
      const email = localStorage.getItem("userEmail");
      if (!email) {
        setWishlistCount(0);
        return;
      }

      const wishlist = localStorage.getItem("wishlist");
      if (wishlist) {
        const items = JSON.parse(wishlist);
        setWishlistCount(items.length);
      } else {
        setWishlistCount(0);
      }
    } catch (error) {
      setWishlistCount(0);
    }
  };

  const checkAuth = () => {
    const email = localStorage.getItem("userEmail");
    const name = localStorage.getItem("userName");

    if (email && name) {
      setIsLoggedIn(true);
      setUserEmail(email);
      setUserName(name);
    } else {
      setIsLoggedIn(false);
      setUserEmail("");
      setUserName("");
    }
  };

  const handleLoginClick = () => {
    router.push("/user/login");
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      localStorage.removeItem("userEmail");
      localStorage.removeItem("userName");

      // Clear wishlist for security - in a real app, this would be stored server-side
      localStorage.removeItem("wishlist");
      setWishlistCount(0);

      setIsLoggedIn(false);
      setUserName("");
      setUserEmail("");
      window.dispatchEvent(new Event("authChange"));
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const getInitials = (name: string) => {
    const words = name.split(" ");
    if (words.length >= 2) {
      return words[0][0] + words[1][0];
    }
    return name.substring(0, 2);
  };

  // Scroll state for dynamic shadow
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 bg-white",
        isScrolled ? "shadow-lg" : "shadow-sm",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 border-b border-gray-100">
        {/* Logo */}
        <Link href="/" className="flex items-center">
          <Image
            src="/my logo/explore cambodia transparant bg.png"
            alt="Explore Cambodia"
            width={240}
            height={60}
            className="h-14 w-auto object-contain"
            priority
          />
        </Link>

        {/* Desktop Navigation - Centered */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                pathname === link.href
                  ? "bg-cambodia-50 text-cambodia-600"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50",
              )}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Wishlist */}
          <Link
            href="/wishlist"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-500 hover:text-cambodia-500 hover:bg-gray-50 transition-all"
            title="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlistCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-cambodia-500 text-[10px] font-bold text-white ring-2 ring-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* User Menu or Login */}
          {!isLoggedIn ? (
            <Button
              onClick={handleLoginClick}
              variant="ghost"
              className="hidden sm:inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            >
              <User className="h-4 w-4" />
              <span className="font-medium">Login</span>
            </Button>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 h-10 px-2 hover:bg-gray-50"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cambodia-500 to-heritage-500 text-sm font-semibold text-white">
                    {getInitials(userName)}
                  </div>
                  <span className="hidden md:inline font-medium text-sm text-gray-700">
                    {userName.split(" ")[0]}
                  </span>
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-1">
                <DropdownMenuLabel className="px-3 py-2">
                  <div className="flex flex-col space-y-0.5">
                    <p className="text-sm font-semibold text-gray-900">
                      {userName}
                    </p>
                    <p className="text-xs text-gray-500">{userEmail}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="my-1" />
                <DropdownMenuItem
                  onClick={() => router.push("/profile")}
                  className="cursor-pointer rounded-md px-3 py-2"
                >
                  <User className="mr-2.5 h-4 w-4 text-gray-400" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => router.push("/setting")}
                  className="cursor-pointer rounded-md px-3 py-2"
                >
                  <Settings className="mr-2.5 h-4 w-4 text-gray-400" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => router.push("/dashboard")}
                  className="cursor-pointer rounded-md px-3 py-2"
                >
                  <Calendar className="mr-2.5 h-4 w-4 text-gray-400" />
                  <span>My Bookings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="my-1" />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer rounded-md px-3 py-2 text-red-600 focus:text-red-600 focus:bg-red-50"
                >
                  <LogOut className="mr-2.5 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Book Now Button */}
          <Button
            className="hidden sm:inline-flex bg-cambodia-500 hover:bg-cambodia-600 text-white font-medium rounded-lg shadow-sm"
            asChild
          >
            <Link href="/destinations">Book Now</Link>
          </Button>

          {/* Mobile Menu */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden h-10 w-10 hover:bg-gray-50"
              >
                <Menu className="h-5 w-5 text-gray-600" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:w-80 p-0">
              <div className="flex h-full flex-col">
                {/* Header */}
                <div className="flex items-center gap-3 border-b border-gray-200 px-6 py-5">
                  <Image
                    src="/my logo/explore cambodia transparant bg.png"
                    alt="Explore Cambodia"
                    width={140}
                    height={36}
                    className="h-8 w-auto object-contain"
                  />
                </div>

                {/* User Info */}
                {isLoggedIn && (
                  <div className="border-b border-gray-200 px-6 py-4 bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-cambodia-500 to-heritage-500 text-sm font-semibold text-white">
                        {getInitials(userName)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {userName}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {userEmail}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation Links */}
                <nav className="flex-1 overflow-y-auto px-4 py-4">
                  <div className="space-y-1">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all",
                          pathname === link.href
                            ? "bg-cambodia-50 text-cambodia-600"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                        )}
                      >
                        {link.name}
                      </Link>
                    ))}
                  </div>

                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <Link
                      href="/wishlist"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between rounded-lg px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <Heart className="h-4 w-4" />
                        <span>Wishlist</span>
                      </div>
                      {wishlistCount > 0 && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cambodia-500 text-[10px] font-bold text-white">
                          {wishlistCount}
                        </span>
                      )}
                    </Link>
                  </div>
                </nav>

                {/* Footer Actions */}
                <div className="border-t border-gray-200 p-4 space-y-2 bg-gray-50">
                  {isLoggedIn ? (
                    <>
                      <Button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          router.push("/dashboard");
                        }}
                        variant="outline"
                        className="w-full justify-start gap-2.5 h-11 border-gray-200"
                      >
                        <Calendar className="h-4 w-4 text-gray-400" />
                        My Bookings
                      </Button>
                      <Button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          handleLogout();
                        }}
                        variant="ghost"
                        className="w-full justify-start gap-2.5 h-11 text-red-600 hover:text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleLoginClick();
                      }}
                      variant="outline"
                      className="w-full justify-start gap-2.5 h-11 border-gray-200"
                    >
                      <User className="h-4 w-4 text-gray-400" />
                      Login
                    </Button>
                  )}
                  <Button
                    className="w-full h-11 bg-cambodia-500 hover:bg-cambodia-600 font-medium"
                    asChild
                  >
                    <Link
                      href="/destinations"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Book Now
                    </Link>
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
