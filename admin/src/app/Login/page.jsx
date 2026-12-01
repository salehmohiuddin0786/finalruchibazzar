"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Shield,
  Utensils,
  Crown,
  Chrome,
} from "lucide-react";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithCredential,
} from "firebase/auth";
import { auth } from "../firebase";
import { Capacitor } from "@capacitor/core";
import UnderReviewPopup from "../components/UnderReviewPopup";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" && window.location.hostname.includes("ruchibazaar.in")
    ? "https://api.ruchibazaar.in/api"
    : "http://localhost:7000/api");
const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
  "839794263601-2pk8ea39dvhk4pis940n89qimuuq879b.apps.googleusercontent.com";

const UNDER_REVIEW_CODE = "RESTAURANT_UNDER_REVIEW";
const UNDER_REVIEW_MESSAGE =
  "Your restaurant account is being reviewed by our admin team. You can login after approval.";

const parseApiResponse = async (response) => {
  const text = await response.text();

  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
};

const Login = () => {
  const router = useRouter();
  const isMounted = useRef(true);
  const redirectTimeoutRef = useRef(null);

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [unregisteredPrompt, setUnregisteredPrompt] = useState(false);
  const [showUnderReviewPopup, setShowUnderReviewPopup] = useState(false);

  const redirectByRole = useCallback(
    (role) => {
      if (role === "admin") router.replace("/Dashboard");
      else if (role === "partner") router.replace("/");
      else router.replace("/");
    },
    [router]
  );

  useEffect(() => {
    const checkAuth = () => {
      try {
        const token =
          localStorage.getItem("token") || sessionStorage.getItem("token");
        const user =
          localStorage.getItem("user") || sessionStorage.getItem("user");
        const restaurant =
          localStorage.getItem("restaurant") ||
          sessionStorage.getItem("restaurant");

        if (token && user) {
          localStorage.setItem("token", token);
          localStorage.setItem("user", user);
          if (restaurant) localStorage.setItem("restaurant", restaurant);
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          sessionStorage.removeItem("restaurant");

          const userData = JSON.parse(user);
          redirectByRole(userData.role);
          return;
        }
      } catch {
        localStorage.clear();
        sessionStorage.clear();
      } finally {
        if (isMounted.current) setIsCheckingAuth(false);
      }
    };

    const timeout = setTimeout(checkAuth, 100);

    return () => {
      isMounted.current = false;
      clearTimeout(timeout);
      if (redirectTimeoutRef.current) clearTimeout(redirectTimeoutRef.current);
    };
  }, [redirectByRole]);

  // Listen for redirect result on page load (essential for mobile & redirect flows)
  useEffect(() => {
    let isMounted = true;
    async function processRedirectResult() {
      try {
        const result = await getRedirectResult(auth);
        if (result && result.user && isMounted) {
          setIsGoogleLoading(true);
          const firebaseIdToken = await result.user.getIdToken();
          const response = await fetch(`${API_URL}/auth/google-portal`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({ firebaseIdToken }),
          });

          const data = await parseApiResponse(response);
          if (!response.ok) {
            if (data.code === UNDER_REVIEW_CODE) {
              setShowUnderReviewPopup(true);
              return;
            }
            if (data.message?.toLowerCase().includes("no admin or partner")) {
              setUnregisteredPrompt(true);
              setError("No restaurant partner account found for this Google email.");
              return;
            }
            throw new Error(data.message || "Google login failed");
          }

          if (!data.token || !data.user) {
            throw new Error("Invalid login response from server");
          }

          saveAuthData(data);
          redirectTimeoutRef.current = setTimeout(() => {
            redirectByRole(data.user.role);
          }, 100);
        }
      } catch (err) {
        console.error("Redirect result error:", err);
        if (err?.code === "auth/missing-initial-state") {
          setError(
            "Google Sign-In session expired or cookies were blocked. Please enable cookies or sign in using your credentials."
          );
        } else if (err?.message) {
          setError(err.message);
        }
      } finally {
        if (isMounted) setIsGoogleLoading(false);
      }
    }
    processRedirectResult();
    return () => {
      isMounted = false;
    };
  }, [redirectByRole]);

  const handleEmailChange = useCallback(
    (e) => {
      setEmail(e.target.value);
      if (error) setError("");
      if (showUnderReviewPopup) setShowUnderReviewPopup(false);
    },
    [error, showUnderReviewPopup]
  );

  const handlePasswordChange = useCallback(
    (e) => {
      setPassword(e.target.value);
      if (error) setError("");
      if (showUnderReviewPopup) setShowUnderReviewPopup(false);
    },
    [error, showUnderReviewPopup]
  );

  const saveAuthData = (data) => {
    const userData = {
      id: data.user.id,
      name: data.user.name,
      email: data.user.email,
      phone: data.user.phone,
      role: data.user.role,
    };

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("restaurant");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("restaurant");

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(userData));

    if (data.restaurant) {
      localStorage.setItem("restaurant", JSON.stringify(data.restaurant));
    }

    const maxAge = rememberMe ? 2592000 : 3600;
    document.cookie = `token=${data.token}; path=/; max-age=${maxAge}; SameSite=Lax`;
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (isLoading) return;

    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await parseApiResponse(response);

      if (!response.ok) {
        if (data.code === UNDER_REVIEW_CODE) {
          setShowUnderReviewPopup(true);
          setIsLoading(false);
          return;
        }
        throw new Error(data.message || "Login failed");
      }

      if (!data.token || !data.user) {
        throw new Error("Invalid login response from server");
      }

      saveAuthData(data);

      redirectTimeoutRef.current = setTimeout(() => {
        redirectByRole(data.user.role);
      }, 100);
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Invalid email or password");
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (isLoading || isGoogleLoading) return;

    setError("");

    try {
      setIsGoogleLoading(true);

      // Check if running inside Capacitor Android/iOS native app
      const isNativeApp =
        typeof window !== "undefined" && Capacitor.isNativePlatform();

      if (isNativeApp) {
        try {
          const { GoogleSignIn } = await import("@capawesome/capacitor-google-sign-in");
          await GoogleSignIn.initialize({
            clientId: GOOGLE_CLIENT_ID,
          });

          const result = await GoogleSignIn.signIn();
          if (!result?.idToken) {
            throw new Error("No ID token returned from Google Sign-In");
          }

          const credential = GoogleAuthProvider.credential(result.idToken);
          const userCredential = await signInWithCredential(auth, credential);
          const firebaseIdToken = await userCredential.user.getIdToken();

          const response = await fetch(`${API_URL}/auth/google-portal`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({ firebaseIdToken }),
          });

          const data = await parseApiResponse(response);

          if (!response.ok) {
            if (data.code === UNDER_REVIEW_CODE) {
              setShowUnderReviewPopup(true);
              return;
            }
            if (data.message?.toLowerCase().includes("no admin or partner")) {
              setUnregisteredPrompt(true);
              setError("No restaurant partner account found for this Google email.");
              return;
            }
            throw new Error(data.message || "Google login failed");
          }

          if (!data.token || !data.user) {
            throw new Error("Invalid login response from server");
          }

          saveAuthData(data);
          redirectTimeoutRef.current = setTimeout(() => {
            redirectByRole(data.user.role);
          }, 100);
          return;
        } catch (nativeError) {
          console.error("Native Google login error:", nativeError);
          const msg = nativeError?.message || "";
          if (
            msg.includes("SIGN_IN_CANCELED") ||
            msg.includes("canceled") ||
            msg.includes("cancelled") ||
            nativeError?.code === "SIGN_IN_CANCELED"
          ) {
            setIsGoogleLoading(false);
            return;
          }
          console.warn("Native Google Sign-In failed, falling back to Web Google Auth:", nativeError);
          // Fall through to Firebase Web Auth flow below
        }
      }

      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });

      const isMobile =
        typeof navigator !== "undefined" &&
        (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        ) || (typeof window !== "undefined" && window.innerWidth <= 768));

      if (isMobile) {
        await signInWithRedirect(auth, provider);
        return;
      }

      let firebaseResult = null;
      try {
        firebaseResult = await signInWithPopup(auth, provider);
      } catch (popupError) {
        if (
          popupError.code === "auth/popup-blocked" ||
          popupError.code === "auth/popup-closed-by-user" ||
          popupError.code === "auth/cancelled-popup-request"
        ) {
          console.warn("Popup blocked/closed, redirecting:", popupError);
          await signInWithRedirect(auth, provider);
          return;
        }
        throw popupError;
      }

      if (!firebaseResult?.user) {
        throw new Error("No user returned from Google authentication");
      }

      const firebaseIdToken = await firebaseResult.user.getIdToken();

      const response = await fetch(`${API_URL}/auth/google-portal`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ firebaseIdToken }),
      });

      const data = await parseApiResponse(response);

      if (!response.ok) {
        if (data.code === UNDER_REVIEW_CODE) {
          setShowUnderReviewPopup(true);
          return;
        }
        throw new Error(data.message || "Google login failed");
      }

      if (!data.token || !data.user) {
        throw new Error("Invalid login response from server");
      }

      saveAuthData(data);
      redirectTimeoutRef.current = setTimeout(() => {
        redirectByRole(data.user.role);
      }, 100);
    } catch (err) {
      console.error("Google login error:", err);
      if (err?.code === "auth/missing-initial-state") {
        setError(
          "Google Sign-In session state was missing or blocked by the browser. Please check browser cookie settings or use email/password."
        );
      } else {
        setError(err.message || "Google login failed");
      }
    } finally {
      const isMobile =
        typeof navigator !== "undefined" &&
        (/Android|webOS|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
          (typeof window !== "undefined" && window.innerWidth <= 768));
      if (!isMobile) {
        setIsGoogleLoading(false);
      }
    }
  };

  const handleRegister = () => {
    router.push("/register");
  };

  const handleForgotPassword = () => {
    router.push("/forgot-password");
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-red-600 rounded-2xl shadow-xs animate-pulse">
            <Utensils className="h-6 w-6 text-white" />
          </div>
          <p className="text-xs font-medium text-gray-500">Verifying partner session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4 sm:p-6">
      <UnderReviewPopup
        open={showUnderReviewPopup}
        onClose={() => setShowUnderReviewPopup(false)}
        message={UNDER_REVIEW_MESSAGE}
      />

      <div className="w-full max-w-md space-y-6 animate-page-in">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-red-600 rounded-2xl shadow-sm">
            <Utensils className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            Ruchi Bazaar Partner
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Sign in to manage your restaurant orders, menu, and payouts
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-6 sm:p-8 space-y-5">
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl space-y-2.5">
              <p className="text-xs sm:text-sm font-medium text-red-700 text-center">
                {error}
              </p>
              {unregisteredPrompt && (
                <div className="text-center pt-2 border-t border-red-200/70">
                  <button
                    type="button"
                    onClick={() => router.push("/register")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-600 text-white rounded-xl text-xs font-semibold hover:bg-red-700 transition-colors"
                  >
                    Register as Restaurant Partner
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="email"
                  placeholder="partner@restaurant.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100 outline-none transition-all"
                  value={email}
                  onChange={handleEmailChange}
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100 outline-none transition-all"
                  value={password}
                  onChange={handlePasswordChange}
                  disabled={isLoading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1"
                  disabled={isLoading}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-gray-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-red-600 rounded"
                  disabled={isLoading}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                onClick={handleForgotPassword}
                className="font-semibold text-red-600 hover:text-red-700 hover:underline"
                disabled={isLoading}
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading || isGoogleLoading}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2 shadow-xs"
            >
              {isLoading ? "Signing in..." : "Sign In"}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-white text-gray-400 font-medium">or</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading || isGoogleLoading}
              className="w-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-800 font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <Chrome className="w-4 h-4 text-red-600" />
              {isGoogleLoading ? "Connecting..." : "Continue with Google"}
            </button>

            <button
              type="button"
              onClick={handleRegister}
              disabled={isLoading}
              className="w-full border border-red-200 bg-red-50/50 hover:bg-red-50 text-red-700 font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors"
            >
              Create Partner Account
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400">
          <Shield className="w-3.5 h-3.5" />
          <span>Secure Ruchi Bazaar Merchant Portal</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
