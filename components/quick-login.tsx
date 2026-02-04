"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Mail, Lock, LogIn, User, Shield } from "lucide-react";

export function QuickLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"user" | "admin">("user");
  const [rememberMe, setRememberMe] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  // Registration form state
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Call the login API
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          role: activeTab, // 'user' or 'admin'
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Login failed");
        return;
      }

      const user = data.user || data.users || data;

      // Store user data in localStorage (for client-side access)
      localStorage.setItem(
        "user",
        JSON.stringify({
          email: user.email || data.email,
          name: user.name || data.name,
          role: user.role || data.role,
        }),
      );

      setOpen(false);

      // Redirect based on user role
      if ((user.role || data.role) === "admin") {
        window.location.href = "/admin";
      } else {
        window.location.href = "/";
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("An error occurred during login");
    }
  };

  const handleGoogleLogin = () => {
    alert("Google login not implemented in demo");
  };

  const handleSignatureLogin = () => {
    alert("M. Signature login not implemented in demo");
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (registerPassword !== registerConfirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    if (registerPassword.length < 6) {
      alert("Password must be at least 6 characters!");
      return;
    }

    // Check if email already exists
    const existingUsers = JSON.parse(
      localStorage.getItem("registeredUsers") || "[]",
    );
    if (existingUsers.some((u: any) => u.email === registerEmail)) {
      alert("Email already registered!");
      return;
    }

    // Create new user
    const newUser = {
      email: registerEmail,
      password: registerPassword,
      name: registerName,
      role: "user",
      createdAt: new Date().toISOString(),
    };

    // Save to localStorage (in real app, this would be API call)
    existingUsers.push(newUser);
    localStorage.setItem("registeredUsers", JSON.stringify(existingUsers));

    // Auto login after registration
    localStorage.setItem(
      "user",
      JSON.stringify({
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
      }),
    );

    alert("Registration successful! Welcome!");
    setOpen(false);
    window.location.href = "/";
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-foreground/80 hover:text-foreground hover:bg-foreground/5"
          aria-label="Log in"
        >
          <LogIn className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] p-0">
        <div className="p-8">
          {!showRegister ? (
            <>
              {/* Login Form */}
              <DialogTitle className="text-3xl font-bold text-gray-900 mb-6">
                Log in
              </DialogTitle>

              {/* User/Admin Tabs */}
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setActiveTab("user")}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                    activeTab === "user"
                      ? "bg-gray-100 text-gray-900"
                      : "bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <User className="h-4 w-4" />
                  <span>User</span>
                </button>
                <button
                  onClick={() => setActiveTab("admin")}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                    activeTab === "admin"
                      ? "bg-gray-200 text-gray-900"
                      : "bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Shield className="h-4 w-4" />
                  <span>Admin</span>
                </button>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                {/* Email Input */}
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-12 h-14 text-base bg-gray-50 border-gray-200 rounded-xl"
                    suppressHydrationWarning
                    required
                  />
                </div>

                {/* Password Input */}
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-12 h-14 text-base bg-gray-50 border-gray-200 rounded-xl"
                    suppressHydrationWarning
                    required
                  />
                </div>

                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="remember"
                      checked={rememberMe}
                      onCheckedChange={(checked) =>
                        setRememberMe(checked as boolean)
                      }
                    />
                    <label
                      htmlFor="remember"
                      className="text-sm text-gray-600 cursor-pointer"
                    >
                      Remember me
                    </label>
                  </div>
                  <button
                    type="button"
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Forgot Password?
                  </button>
                </div>

                {/* Login Button */}
                <Button
                  type="submit"
                  className="w-full h-14 text-base font-semibold bg-blue-600 hover:bg-blue-700 rounded-xl"
                >
                  Log in
                </Button>

                {/* Divider */}
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500">or</span>
                  </div>
                </div>

                {/* Social Login Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGoogleLogin}
                    className="h-12 rounded-xl border-gray-200 hover:bg-gray-50"
                  >
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Google
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSignatureLogin}
                    className="h-12 rounded-xl border-gray-200 hover:bg-gray-50"
                  >
                    <svg
                      className="w-5 h-5 mr-2"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <path
                        d="M3 12h18M3 6h18M3 18h18"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                    M. Signature
                  </Button>
                </div>

                {/* Register Link */}
                <div className="text-center pt-4">
                  <span className="text-gray-600">Don't have an account? </span>
                  <button
                    type="button"
                    onClick={() => setShowRegister(true)}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Sign Up
                  </button>
                </div>
              </form>
            </>
          ) : (
            <>
              {/* Register Form */}
              <DialogTitle className="text-3xl font-bold text-gray-900 mb-6">
                Create Account
              </DialogTitle>

              <form onSubmit={handleRegister} className="space-y-4">
                {/* Name Input */}
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Full Name"
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    className="pl-12 h-14 text-base bg-gray-50 border-gray-200 rounded-xl"
                    suppressHydrationWarning
                    required
                  />
                </div>

                {/* Email Input */}
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="email"
                    placeholder="Email"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    className="pl-12 h-14 text-base bg-gray-50 border-gray-200 rounded-xl"
                    suppressHydrationWarning
                    required
                  />
                </div>

                {/* Password Input */}
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="password"
                    placeholder="Password (min 6 characters)"
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    className="pl-12 h-14 text-base bg-gray-50 border-gray-200 rounded-xl"
                    suppressHydrationWarning
                    required
                    minLength={6}
                  />
                </div>

                {/* Confirm Password Input */}
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="password"
                    placeholder="Confirm Password"
                    value={registerConfirmPassword}
                    onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                    className="pl-12 h-14 text-base bg-gray-50 border-gray-200 rounded-xl"
                    suppressHydrationWarning
                    required
                  />
                </div>

                {/* Register Button */}
                <Button
                  type="submit"
                  className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold rounded-xl shadow-md hover:shadow-lg transition-all"
                >
                  Create Account
                </Button>

                {/* Back to Login */}
                <div className="text-center pt-4">
                  <span className="text-gray-600">
                    Already have an account?{" "}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowRegister(false);
                      setRegisterName("");
                      setRegisterEmail("");
                      setRegisterPassword("");
                      setRegisterConfirmPassword("");
                    }}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Sign In
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
