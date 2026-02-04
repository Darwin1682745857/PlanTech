"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Heart, User, LogOut, BookOpen, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

export function Header() {
  const router = useRouter();
  const { toast } = useToast();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [userInitials, setUserInitials] = useState<string>("");
  const [wishlistCount, setWishlistCount] = useState(0);

  const updateWishlistCount = useCallback(() => {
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
  }, []);

  useEffect(() => {
    // Check if user is logged in
    const checkAuth = () => {
      const email = localStorage.getItem("userEmail");
      if (email) {
        setUserEmail(email);
        // Extract name from email (part before @)
        const name = email.split("@")[0];
        // Capitalize first letter and replace dots/underscores with spaces
        const formattedName = name
          .replace(/[._]/g, " ")
          .split(" ")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");
        setUserName(formattedName);

        // Get initials (first 2 letters or first letter of first two words)
        const words = formattedName.split(" ");
        const initials =
          words.length > 1
            ? words[0][0] + words[1][0]
            : formattedName.substring(0, 2);
        setUserInitials(initials.toUpperCase());
      } else {
        setUserEmail(null);
        setUserName("");
        setUserInitials("");
      }
    };

    checkAuth();
    updateWishlistCount();

    // Handler for storage changes (login/logout)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "userEmail" || e.key === "userName" || e.key === null) {
        checkAuth();
      }
      if (e.key === "wishlist" || e.key === null) {
        updateWishlistCount();
      }
    };

    // Handler for wishlist changes
    const handleWishlistChange = () => {
      updateWishlistCount();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("wishlistChange", handleWishlistChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("wishlistChange", handleWishlistChange);
    };
  }, [updateWishlistCount]);

  const handleLogout = () => {
    // Clear user data
    localStorage.removeItem("userEmail");
    setUserEmail(null);
    setUserName("");
    setUserInitials("");

    // Clear wishlist for security - in a real app, this would be stored server-side
    localStorage.removeItem("wishlist");
    setWishlistCount(0);

    toast({ title: "Logged out successfully" });

    // Force page refresh to update all components
    window.location.href = "/";
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white   ">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center">
          <Image
            src="/my logo/explore cambodia transparant bg.png"
            alt="Explore Cambodia"
            width={260}
            height={110}
            className="h-14 w-auto object-contain"
            priority
          />
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link
            href="/destinations"
            className="text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            Destinations
          </Link>
          <Link
            href="/experiences"
            className="text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            Experiences
          </Link>
          <Link
            href="/tours"
            className="text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            Tours
          </Link>
          <Link
            href="/blogs"
            className="text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            Blogs
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/wishlist"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-500 hover:text-cambodia-500 hover:bg-gray-50 transition-all"
            title="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlistCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-cambodia-500 text-[10px] font-bold text-white ring-2 ring-white">
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            )}
          </Link>

          {userEmail ? (
            // User is logged in - show user menu
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 h-10"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-sm">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden md:inline font-medium text-sm">
                    {userName}
                  </span>
                  <ChevronDown className="w-4 h-4 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {userName}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {userEmail}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/dashboard")}>
                  <BookOpen className="mr-2 h-4 w-4" />
                  <span>My Bookings</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            // User is not logged in - show login button
            <Button
              onClick={() => router.push("/user/login")}
              variant="ghost"
              className="flex items-center gap-2"
            >
              <User className="w-4 h-4" />
              <span>Login</span>
            </Button>
          )}

          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            Book Now
          </Button>
        </div>
      </div>
    </header>
  );
}
