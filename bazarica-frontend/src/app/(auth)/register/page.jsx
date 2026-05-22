"use client";
import { useEffect, useRef, useState } from "react";
import { signIn } from "next-auth/react";
import Script from "next/script";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/Components/ui/textarea";

import { ShoppingBag, Mail, Lock, User, AlertCircle, Phone, CalendarDays, MapPin } from "lucide-react";
import { Alert, AlertDescription } from "@/Components/ui/alert";

const initialFormData = {
  name: "",
  email: "",
  phone: "",
  gender: "",
  dateOfBirth: "",
  address: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [turnstileLoaded, setTurnstileLoaded] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const captchaContainerRef = useRef(null);
  const turnstileWidgetIdRef = useRef(null);
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (
      !turnstileLoaded ||
      !turnstileSiteKey ||
      !captchaContainerRef.current ||
      turnstileWidgetIdRef.current !== null ||
      typeof window === "undefined" ||
      !window.turnstile
    ) {
      return undefined;
    }

    turnstileWidgetIdRef.current = window.turnstile.render(captchaContainerRef.current, {
      sitekey: turnstileSiteKey,
      callback: (token) => {
        setCaptchaToken(token);
        setError("");
      },
      "expired-callback": () => {
        setCaptchaToken("");
      },
      "error-callback": () => {
        setCaptchaToken("");
      },
      theme: "light",
    });

    return () => {
      if (typeof window !== "undefined" && window.turnstile && turnstileWidgetIdRef.current !== null) {
        window.turnstile.remove(turnstileWidgetIdRef.current);
        turnstileWidgetIdRef.current = null;
      }
    };
  }, [turnstileLoaded, turnstileSiteKey]);

  const resetTurnstile = () => {
    if (typeof window !== "undefined" && window.turnstile && turnstileWidgetIdRef.current !== null) {
      window.turnstile.reset(turnstileWidgetIdRef.current);
    }
    setCaptchaToken("");
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
    setSuccessMessage("");
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setSuccessMessage("");
    setGoogleLoading(true);
    await signIn("google", { callbackUrl: "/" });
    setGoogleLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!turnstileSiteKey) {
      setError("Registration captcha is not configured yet");
      return;
    }

    if (!captchaToken) {
      setError("Complete the captcha before creating an account");
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          captchaToken,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Registration failed");
        resetTurnstile();
        setLoading(false);
        return;
      }

      setSuccessMessage(
        data.message || "Account created. Please verify your email before signing in.",
      );
      setFormData(initialFormData);
      resetTurnstile();
      setLoading(false);
    } catch (err) {
      setError("Something went wrong. Please try again.");
      resetTurnstile();
      setLoading(false);
    }
  };
  

  return (
    <div className="flex items-center justify-center min-h-screen  p-4">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => setTurnstileLoaded(true)}
      />
      <div className="w-full max-w-md">
        {/* Logo/Brand Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full bg-primary shadow-lg mb-4">
            <ShoppingBag className="w-6 h-6 md:w-8 md:h-8  text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Join Bazarica</h1>
          <p className="text-gray-600">Create your account and start shopping</p>
        </div>

        <Card className="shadow-xl border-0 overflow-hidden">
          <div className="h-2 bg-primary" />
          
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-2xl font-bold text-center text-gray-900">
              Create Account
            </CardTitle>
          </CardHeader>

          <CardContent className="px-6 pb-6">
            {error && (
              <Alert variant="destructive" className="mb-4 border-red-200 bg-red-50">
                <AlertCircle className="h-4 w-4 text-primary" />
                <AlertDescription className="text-red-800">{error}</AlertDescription>
              </Alert>
            )}

            {successMessage && (
              <Alert className="mb-4 border-emerald-200 bg-emerald-50 text-emerald-900">
                <AlertCircle className="h-4 w-4 text-emerald-600" />
                <AlertDescription>{successMessage}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                  Full Name
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    className="pl-10 h-11 border-gray-300 focus:border-primary focus:ring-primary"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="pl-10 h-11 border-gray-300 focus:border-primary focus:ring-primary"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                  Phone Number
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    value={formData.phone}
                    onChange={handleChange}
                    className="pl-10 h-11 border-gray-300 focus:border-primary focus:ring-primary"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="gender" className="text-sm font-medium text-gray-700">
                    Gender
                  </Label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900 shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    required
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth" className="text-sm font-medium text-gray-700">
                    Date of Birth
                  </Label>
                  <div className="relative">
                    <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                      id="dateOfBirth"
                      name="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      className="pl-10 h-11 border-gray-300 focus:border-primary focus:ring-primary"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address" className="text-sm font-medium text-gray-700">
                  Address
                </Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <Textarea
                    id="address"
                    name="address"
                    placeholder="Enter your full address"
                    value={formData.address}
                    onChange={handleChange}
                    className="min-h-24 border-gray-300 pl-10 focus:border-primary focus:ring-primary"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Create a strong password"
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-10 h-11 border-gray-300 focus:border-primaryfocus:ring-primary"
                    required
                    minLength={8}
                  />
                </div>
                <p className="text-xs text-gray-500">Must be at least 8 characters</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
                  Confirm Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="pl-10 h-11 border-gray-300 focus:border-primary focus:ring-primary"
                    required
                    minLength={8}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Security Check
                </Label>
                <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
                  <div ref={captchaContainerRef} />
                  {!turnstileSiteKey && (
                    <p className="mt-2 text-xs text-red-600">
                      Turnstile site key is missing. Add NEXT_PUBLIC_TURNSTILE_SITE_KEY to enable registration.
                    </p>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading || googleLoading || !turnstileSiteKey}
                className="w-full h-11 bg-primary  text-white font-semibold shadow-md hover:shadow-lg transition-all duration-200"
                style={{ backgroundColor: loading ? undefined : "#FF4647" }}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating Account...
                  </span>
                ) : (
                  "Create Account"
                )}
              </Button>

              <p className="text-xs text-center text-gray-500">
                Credential sign-up uses Cloudflare Turnstile and requires email verification.
              </p>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-500">Or continue with</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={loading || googleLoading}
                onClick={handleGoogleSignIn}
                className="w-full h-11 border-gray-300 bg-white text-gray-900 hover:bg-gray-50"
              >
                {googleLoading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Redirecting to Google...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-3">
                    <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24">
                      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.7 3.9-5.5 3.9-3.3 0-6.1-2.8-6.1-6.2s2.8-6.2 6.1-6.2c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 2.9 14.7 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12Z"/>
                      <path fill="#34A853" d="M2 12c0 2.2.7 4.2 2 5.8l3.3-2.6c-.8-.7-1.4-1.9-1.4-3.2s.5-2.5 1.4-3.2L4 6.2C2.7 7.8 2 9.8 2 12Z"/>
                      <path fill="#FBBC05" d="M12 22c2.7 0 4.9-.9 6.6-2.4l-3.2-2.5c-.9.6-2 .9-3.4.9-2.5 0-4.6-1.7-5.4-4l-3.4 2.6C5 19.9 8.2 22 12 22Z"/>
                      <path fill="#4285F4" d="M18.6 19.6c1.9-1.8 3-4.4 3-7.4 0-.7-.1-1.2-.2-1.7H12v3.9h5.5c-.2 1-.8 2.4-1.9 3.3l3 2.3Z"/>
                    </svg>
                    Continue with Google
                  </span>
                )}
              </Button>

              <p className="text-xs text-center text-gray-500">
                Google accounts are treated as verified, so they do not need the email verification email.
              </p>

              <p className="text-sm text-center text-gray-600">
                Already have an account?{" "}
                <a
                  href="/login"
                  className="font-semibold text-primary hover:text-primary hover:underline transition-colors"
                >
                  Sign in
                </a>
              </p>
            </form>

            <p className="text-xs text-center text-gray-500 mt-6">
              By creating an account, you agree to our{" "}
              <a href="/terms" className="text-primary hover:underline">
                Terms
              </a>{" "}
              and{" "}
              <a href="/privacy" className="text-primary hover:underline">
                Privacy Policy
              </a>
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-500 mt-6">
          Need help? <a href="/support" className="text-primary hover:underline">Contact Support</a>
        </p>
      </div>
    </div>
  );
}