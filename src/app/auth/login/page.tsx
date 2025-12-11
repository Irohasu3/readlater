"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp, User } from "@/lib/store";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookMarked, ArrowRight } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AuthPage() {
  const { login } = useApp();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  // Field-specific error states
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [nameError, setNameError] = useState("");
  const [generalError, setGeneralError] = useState("");

  // ---------- HELPERS ----------
  const clearAllErrors = () => {
    setEmailError("");
    setPasswordError("");
    setNameError("");
    setGeneralError("");
  };

  // ---------------- LOGIN ----------------
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAllErrors();

    if (!email) {
      setEmailError("Email is required");
      return;
    }
    if (!password) {
      setPasswordError("Password is required");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Map server error if possible
        if (data.error?.toLowerCase().includes("user not found") || data.error?.toLowerCase().includes("email")) {
          setEmailError(data.error);
        } else if (data.error?.toLowerCase().includes("password")) {
          setPasswordError(data.error);
        } else {
          setGeneralError(data.error || "Login failed");
        }
        return;
      }

      const user: User = {
        id: data.user.id.toString(),
        name: data.user.name,
        email: data.user.email,
      };

      login(user, data.token);
      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setGeneralError("Server error. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- REGISTER ----------------
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAllErrors();

    // client-side validation BEFORE setting loading
    if (!name.trim()) {
      setNameError("Full name is required");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      setEmailError("Email is required");
      return;
    }
    if (!emailRegex.test(email)) {
      setEmailError("Invalid email format");
      return;
    }

    // Password policy (adjust if you want a different policy)
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    if (!password) {
      setPasswordError("Password is required");
      return;
    }
    if (!passwordRegex.test(password)) {
      setPasswordError(
        "Password must be at least 8 chars, include uppercase, lowercase, number, and special char."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Map server errors to fields when possible
        if (data.error?.toLowerCase().includes("email")) setEmailError(data.error);
        else if (data.error?.toLowerCase().includes("password")) setPasswordError(data.error);
        else if (data.error?.toLowerCase().includes("name")) setNameError(data.error);
        else setGeneralError(data.error || "Registration failed");
        return;
      }

      // backend should return user and token (see your auth route)
      const user: User = {
        id: data.user.id.toString(),
        name: data.user.name,
        email: data.user.email,
      };

      login(user, data.token);
      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setGeneralError("Server error. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  // Input onChange helpers clear specific field errors so they don't "stick"
  const onEmailChange = (v: string) => {
    setEmail(v);
    if (emailError) setEmailError("");
    if (generalError) setGeneralError("");
  };
  const onPasswordChange = (v: string) => {
    setPassword(v);
    if (passwordError) setPasswordError("");
    if (generalError) setGeneralError("");
  };
  const onNameChange = (v: string) => {
    setName(v);
    if (nameError) setNameError("");
    if (generalError) setGeneralError("");
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between bg-primary p-12 text-primary-foreground relative overflow-hidden">
        <div className="relative z-10 flex items-center gap-2">
          <div className="bg-white/10 p-2 rounded-lg backdrop-blur-sm">
            <BookMarked className="h-6 w-6" />
          </div>
          <span className="font-serif font-bold text-2xl tracking-tight">ReadLater</span>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="font-serif text-5xl font-bold mb-6 leading-tight">
            Curate your reading list.
          </h1>
          <p className="text-lg text-primary-foreground/80 leading-relaxed">
            Stop losing links. ReadLater securely stores everything you want to read later.
          </p>
        </div>

        <div className="relative z-10 text-sm text-primary-foreground/60">
          Student Friendly • Professional Grade • Secure
        </div>
      </div>

      {/* Right panel */}
      <div className="flex items-center justify-center p-6 bg-background">
        <div className="w-full max-w-md space-y-8 animate-in slide-in-from-right-8 duration-500">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="login">Sign In</TabsTrigger>
              <TabsTrigger value="register">Create Account</TabsTrigger>
            </TabsList>

            {generalError && <div className="text-red-500 text-sm font-medium mb-2">{generalError}</div>}

            <TabsContent value="login">
              <Card className="border-none shadow-none bg-transparent">
                <form onSubmit={handleLogin}>
                  <CardContent className="space-y-4 px-0">
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => onEmailChange(e.target.value)}
                        className="bg-white"
                      />
                      {emailError && <p className="text-red-500 text-xs">{emailError}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label>Password</Label>
                      <Input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => onPasswordChange(e.target.value)}
                        className="bg-white"
                      />
                      {passwordError && <p className="text-red-500 text-xs">{passwordError}</p>}
                    </div>
                  </CardContent>
                  <CardFooter className="px-0 pt-4">
                    <Button type="submit" disabled={loading} className="w-full">
                      {loading ? "Signing in..." : "Sign In"} <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardFooter>
                </form>
              </Card>
            </TabsContent>

            <TabsContent value="register">
              <Card className="border-none shadow-none bg-transparent">
                <form onSubmit={handleRegister}>
                  <CardContent className="space-y-4 px-0">
                    <div className="space-y-2">
                      <Label>Full Name</Label>
                      <Input
                        required
                        value={name}
                        onChange={(e) => onNameChange(e.target.value)}
                        className="bg-white"
                      />
                      {nameError && <p className="text-red-500 text-xs">{nameError}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => onEmailChange(e.target.value)}
                        className="bg-white"
                      />
                      {emailError && <p className="text-red-500 text-xs">{emailError}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label>Password</Label>
                      <Input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => onPasswordChange(e.target.value)}
                        className="bg-white"
                      />
                      {passwordError && <p className="text-red-500 text-xs">{passwordError}</p>}
                    </div>
                  </CardContent>
                  <CardFooter className="px-0 pt-4">
                    <Button type="submit" disabled={loading} className="w-full">
                      {loading ? "Creating..." : "Create Account"} <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardFooter>
                </form>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
