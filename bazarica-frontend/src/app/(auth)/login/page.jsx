"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";


import { ShoppingBag, Mail, Lock, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/Components/ui/alert";
import { Checkbox } from "@radix-ui/react-checkbox";
import { useDispatch } from "react-redux";
import { setUser } from "../../../../redux/slices/authSlices";

export default function LoginPage() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const verificationStatus = searchParams.get("verified");
  const verificationMessage =
    verificationStatus === "success"
      ? "Your email has been verified. You can sign in now."
      : verificationStatus === "invalid"
        ? "That verification link is invalid or has expired."
        : verificationStatus === "error"
          ? "We could not verify your email right now. Please try again later."
          : "";

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };
  const dispatch = useDispatch();
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      redirect: false,
      email: formData.email,
      password: formData.password,
    });

    setLoading(false);

    if (result.error) {
      setError(
        result.error === "CredentialsSignin"
          ? "Invalid account or password"
          : result.error,
      );
    } else {
      const sessionRes = await fetch("/api/auth/session");
      const session = await sessionRes.json();
      dispatch(setUser({
        user: session.user,
        token: session.token,
      }))
      const userRole = session?.user?.role;
       if(userRole === 'admin'){
        window.location.href = "/adminDashboard"
       }
       else if(userRole === 'seller'){
        window.location.href = "/sellerDashboard"
       }
       else{
        window.location.href = "/";
       }
      
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setGoogleLoading(true);
    await signIn("google", { callbackUrl: "/" });
    setGoogleLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen  p-4">
      <div className="w-full max-w-md">
        {/* Logo/Brand Section */}
        <div className="text-center mb-4">
          <div className="inline-flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full bg-primary shadow-lg mb-4">
            <ShoppingBag className=" w-6 h-6 md:w-8 md:h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h1>
          <p className="text-gray-600">Sign in to continue shopping</p>
        </div>

        <Card className="shadow-xl border-0 overflow-hidden">
          <div className="h-2 bg-primary" />

          <CardHeader className="space-y-1 ">
            <CardTitle className="text-2xl font-bold text-center text-gray-900">
              Sign In
            </CardTitle>
          </CardHeader>

          <CardContent className="px-6 pb-6">
            {verificationMessage && (
              <Alert className="mb-4 border-emerald-200 bg-emerald-50">
                <AlertCircle className="h-4 w-4 text-emerald-600" />
                <AlertDescription className="text-emerald-800">
                  {verificationMessage}
                </AlertDescription>
              </Alert>
            )}

            {error && (
              <Alert variant="destructive" className="mb-4 border-red-200 bg-red-50">
                <AlertCircle className="h-4 w-4 text-primary" />
                <AlertDescription className="text-red-800">{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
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
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                    Password
                  </Label>
                  <a
                    href="/forgot-password"
                    className="text-sm font-medium text-primary hover:text-red-500 hover:underline transition-colors"
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-10 h-11 border-gray-300 focus:border-primary focus:ring-primary00"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={setRememberMe}
                  className="border-gray-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <label
                  htmlFor="remember"
                  className="text-sm font-medium text-gray-700 cursor-pointer"
                >
                  Remember me for 30 days
                </label>
              </div>

              <Button
                type="submit"
                disabled={loading || googleLoading}
                className="w-full h-11 bg-primary hover:bg-red-500 text-white font-semibold shadow-md hover:shadow-lg transition-all duration-200"
                style={{ backgroundColor: loading ? undefined : "#FF4647" }}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-.75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Signing In...
                  </span>
                ) : (
                  "Sign In"
                )}
              </Button>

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
                Google accounts can sign in immediately without a separate email verification step.
              </p>

              <p className="text-sm text-center text-gray-600">
                Don't have an account?{" "}
                <a
                  href="/register"
                  className="font-semibold text-primary hover:text-red-500 hover:underline transition-colors"
                >
                  Create account
                </a>
              </p>
            </form>

            <p className="text-xs text-center text-gray-500 mt-6">
              Protected by industry-standard encryption
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-500 mt-6">
          Having trouble? <a href="/support" className="text-primary hover:underline">Contact Support</a>
        </p>
      </div>
    </div>
  );
}