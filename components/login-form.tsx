"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role: "user" }),
      });

      const data = await res.json();

      if (res.ok) {
        const user = data.user || data.users || data;

        localStorage.setItem("userEmail", user.email || "");
        localStorage.setItem("userName", user.name || "");
        localStorage.setItem("userFirstName", user.firstName || "");
        localStorage.setItem("userLastName", user.lastName || "");
        if (user.phone) {
          localStorage.setItem("userPhone", user.phone);
        }
        if (user.id) {
          localStorage.setItem("userId", user.id.toString());
        }
        window.dispatchEvent(new Event("authChange"));

        toast({
          title: "Welcome back!",
          description: `Successfully logged in as ${user.name || data.name || user.email}`,
        });

        const params = new URLSearchParams(window.location.search);
        const redirect = params.get("redirect") || "/";

        setTimeout(() => {
          router.push(redirect);
        }, 500);
      } else {
        toast({
          title: "Login failed",
          description: data.error || "Invalid credentials",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Login error:", error);
      toast({
        title: "Error",
        description: "Network error. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 md:grid md:grid-cols-2 md:gap-8">
      {/* Left side - Image */}
      <div className="relative hidden h-full min-h-[500px] flex-col overflow-hidden rounded-xl bg-muted p-10 text-white md:flex">
        <Image
          src="/assets/island with boat image.png"
          alt="Cambodia Beach"
          fill
          className="absolute inset-0 object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30" />
        <div className="relative z-20 mt-auto">
          <blockquote className="space-y-2">
            <p className="text-lg font-medium">
              "Discover the wonders of Cambodia - from ancient temples to
              pristine beaches."
            </p>
            <footer className="text-sm text-gray-300">
              Explore Cambodia - Your Gateway to Adventure
            </footer>
          </blockquote>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 text-center md:text-left">
          <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
          <p className="text-sm text-muted-foreground">
            Enter your credentials to access your account
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
              autoComplete="email"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link
                href="/user/forgot-password"
                className="text-xs text-muted-foreground hover:text-primary underline-offset-4 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                autoComplete="current-password"
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>

          {/* Dev helper: autofill demo account */}
          <div className="text-center mt-2">
            <button
              type="button"
              className="text-sm text-muted-foreground hover:text-primary"
              onClick={() => {
                setEmail("user1@gmail.com");
                setPassword("password");
                // optionally auto-submit
              }}
            >
              Use demo account
            </button>
          </div>
        </form>

        {/* <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
          <span className="relative z-10 bg-background px-2 text-muted-foreground">
            Demo Account
          </span>
        </div>

        <div className="rounded-lg border border-border bg-muted/50 p-3">
          <p className="text-xs text-muted-foreground mb-1">
            <strong className="text-foreground">Email:</strong>{" "}
            john.doe@example.com
          </p>
          <p className="text-xs text-muted-foreground">
            <strong className="text-foreground">Password:</strong> user123
          </p>
        </div> */}

        <div className="text-center text-sm">
          Don't have an account?{" "}
          <Link
            href="/user/signup"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Sign up
          </Link>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
