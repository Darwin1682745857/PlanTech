"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "default" | "light" | "dark";
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
  linkTo?: string;
}

export function Logo({
  variant = "default",
  size = "md",
  showText = false,
  className,
  linkTo = "/",
}: LogoProps) {
  const sizeClasses = {
    sm: "h-20",
    md: "h-24",
    lg: "h-28",
  };

  const logoSrc = "/my logo/explore cambodia transparant bg.png";

  const logoElement = (
    <div className={cn("flex items-center gap-2", className)}>
      <Image
        src={logoSrc}
        alt="Explore Cambodia"
        width={180}
        height={75}
        className={cn(
          sizeClasses[size],
          "w-auto object-contain",
          variant === "light" && "brightness-0 invert"
        )}
        priority
      />
    </div>
  );

  if (linkTo) {
    return (
      <Link href={linkTo} className="flex items-center">
        {logoElement}
      </Link>
    );
  }

  return logoElement;
}

// Simple icon-only logo for compact spaces
export function LogoIcon({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClasses = {
    sm: "w-10 h-10",
    md: "w-14 h-14",
    lg: "w-20 h-20",
  };

  return (
    <div
      className={cn(
        sizeClasses[size],
        "bg-cambodia-500 rounded-lg flex items-center justify-center",
        className
      )}
    >
      <Image
        src="/my logo/explore cambodia transparant bg.png"
        alt="Explore Cambodia"
        width={100}
        height={105}
        className="w-3/4 h-3/4 object-contain"
        priority
      />
    </div>
  );
}
