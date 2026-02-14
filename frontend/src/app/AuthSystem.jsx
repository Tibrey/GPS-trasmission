"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowLeft,
} from "lucide-react";
import { useAuth } from "./context/AuthContext";

const InputField = ({
  icon: Icon,
  type,
  name,
  placeholder,
  value,
  error,
  showToggle,
  showPassword,
  onTogglePassword,
  onChange,
}) => (
  <div className="mb-4">
    <div className="relative">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
        <Icon size={20} />
      </div>
      <input
        type={showToggle && showPassword ? "text" : type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`w-full pl-10 ${showToggle ? "pr-12" : "pr-4"} py-3 bg-white border rounded-lg text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-all ${
          error
            ? "border-red-500 focus:ring-red-200"
            : "border-slate-300 focus:ring-blue-200 focus:border-blue-400"
        }`}
      />
      {showToggle && (
        <button
          type="button"
          onClick={onTogglePassword}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      )}
    </div>
    {error && (
      <div className="flex items-center gap-1 mt-1 text-red-500 text-sm">
        <AlertCircle size={14} />
        <span>{error}</span>
      </div>
    )}
  </div>
);

const AuthSystem = () => {
  const router = useRouter();
  const { login, register: apiRegister } = useAuth();
  const [currentPage, setCurrentPage] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
  });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return "Email is required";
    if (!emailRegex.test(email)) return "Please enter a valid email address";
    return "";
  };

  const validatePassword = (password) => {
    if (!password) return "Password is required";
    if (password.length < 8) return "Password must be at least 8 characters";
    if (!/(?=.*[a-z])/.test(password))
      return "Password must contain at least one lowercase letter";
    if (!/(?=.*[A-Z])/.test(password))
      return "Password must contain at least one uppercase letter";
    if (!/(?=.*\d)/.test(password))
      return "Password must contain at least one number";
    if (!/(?=.*[@$!%*?&])/.test(password))
      return "Password must contain at least one special character (@$!%*?&)";
    return "";
  };

  const validateName = (name) => {
    if (!name) return "Name is required";
    if (name.length < 2) return "Name must be at least 2 characters";
    if (!/^[a-zA-Z\s]+$/.test(name))
      return "Name can only contain letters and spaces";
    return "";
  };

  const validateConfirmPassword = (password, confirmPassword) => {
    if (!confirmPassword) return "Please confirm your password";
    if (password !== confirmPassword) return "Passwords do not match";
    return "";
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    setSuccessMessage("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const newErrors = {};
    const emailError = validateEmail(formData.email);
    if (emailError) newErrors.email = emailError;
    if (!formData.password) newErrors.password = "Password is required";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setSubmitting(true);
    setErrors({});
    try {
      await login(formData.email, formData.password);
      setSuccessMessage("Login successful! Redirecting...");
      router.push("/dashboard");
    } catch (err) {
      setErrors({ password: err.response?.data?.detail || "Invalid email or password" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    const newErrors = {};
    const nameError = validateName(formData.name);
    if (nameError) newErrors.name = nameError;
    const emailError = validateEmail(formData.email);
    if (emailError) newErrors.email = emailError;
    const passwordError = validatePassword(formData.password);
    if (passwordError) newErrors.password = passwordError;
    const confirmPasswordError = validateConfirmPassword(
      formData.password,
      formData.confirmPassword,
    );
    if (confirmPasswordError) newErrors.confirmPassword = confirmPasswordError;
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setSubmitting(true);
    setErrors({});
    try {
      await apiRegister(formData.email, formData.password, "NORMAL_USER");
      setSuccessMessage("Account created successfully! Sign in below.");
      setCurrentPage("login");
      setFormData((prev) => ({ ...prev, password: "", confirmPassword: "" }));
    } catch (err) {
      setErrors({ email: err.response?.data?.detail || "Registration failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    const newErrors = {};
    const emailError = validateEmail(formData.email);
    if (emailError) newErrors.email = emailError;
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setSuccessMessage("Password reset link sent to your email!");
    setTimeout(() => {
      setCurrentPage("login");
      setFormData({ email: "", password: "", confirmPassword: "", name: "" });
      setSuccessMessage("");
      setErrors({});
    }, 2000);
  };

  const switchPage = (page) => {
    setFormData({ email: "", password: "", confirmPassword: "", name: "" });
    setErrors({});
    setSuccessMessage("");
    setShowPassword(false);
    setCurrentPage(page);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {successMessage && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-center">
              {successMessage}
            </div>
          )}

          {/* Login Page */}
          {currentPage === "login" && (
            <div>
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-slate-900 mb-2">
                  Welcome Back
                </h1>
                <p className="text-slate-700">Sign in to your account</p>
              </div>
              <form onSubmit={handleLogin}>
                <InputField
                  icon={Mail}
                  type="email"
                  name="email"
                  placeholder="Email address"
                  value={formData.email}
                  error={errors.email}
                  onChange={handleInputChange}
                />
                <InputField
                  icon={Lock}
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  error={errors.password}
                  showToggle={true}
                  showPassword={showPassword}
                  onTogglePassword={() => setShowPassword(!showPassword)}
                  onChange={handleInputChange}
                />
                <div className="flex items-center justify-between mb-6">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="mr-2 w-4 h-4 text-blue-600 rounded"
                    />
                    <span className="text-sm text-slate-700">Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => switchPage("forgot")}
                    className="text-sm text-blue-700 hover:text-blue-800 font-medium"
                  >
                    Forgot password?
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-colors mb-4"
                >
                  {submitting ? "Signing in..." : "Sign In"}
                </button>
              </form>
              <div className="text-center">
                <p className="text-slate-700">
                  Don't have an account?{" "}
                  <button
                    onClick={() => switchPage("signup")}
                    className="text-blue-700 hover:text-blue-800 font-semibold"
                  >
                    Sign up
                  </button>
                </p>
              </div>
            </div>
          )}

          {/* Sign Up Page */}
          {currentPage === "signup" && (
            <div>
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-slate-900 mb-2">
                  Create Account
                </h1>
                <p className="text-slate-700">Sign up to get started</p>
              </div>
              <form onSubmit={handleSignUp}>
                <InputField
                  icon={User}
                  type="text"
                  name="name"
                  placeholder="Full name"
                  value={formData.name}
                  error={errors.name}
                  onChange={handleInputChange}
                />
                <InputField
                  icon={Mail}
                  type="email"
                  name="email"
                  placeholder="Email address"
                  value={formData.email}
                  error={errors.email}
                  onChange={handleInputChange}
                />
                <InputField
                  icon={Lock}
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  error={errors.password}
                  showToggle={true}
                  showPassword={showPassword}
                  onTogglePassword={() => setShowPassword(!showPassword)}
                  onChange={handleInputChange}
                />
                <InputField
                  icon={Lock}
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  error={errors.confirmPassword}
                  showToggle={false}
                  onChange={handleInputChange}
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-colors mb-4"
                >
                  {submitting ? "Creating account..." : "Create Account"}
                </button>
              </form>
              <div className="text-center">
                <p className="text-slate-700">
                  Already have an account?{" "}
                  <button
                    onClick={() => switchPage("login")}
                    className="text-blue-700 hover:text-blue-800 font-semibold"
                  >
                    Sign in
                  </button>
                </p>
              </div>
            </div>
          )}

          {/* Forgot Password Page */}
          {currentPage === "forgot" && (
            <div>
              <button
                onClick={() => switchPage("login")}
                className="flex items-center gap-2 text-slate-700 hover:text-slate-900 mb-6"
              >
                <ArrowLeft size={20} />
                <span>Back to login</span>
              </button>
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-slate-900 mb-2">
                  Reset Password
                </h1>
                <p className="text-slate-700">
                  Enter your email to receive a reset link
                </p>
              </div>
              <form onSubmit={handleForgotPassword}>
                <InputField
                  icon={Mail}
                  type="email"
                  name="email"
                  placeholder="Email address"
                  value={formData.email}
                  error={errors.email}
                  onChange={handleInputChange}
                />
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors mb-4"
                >
                  Send Reset Link
                </button>
              </form>
              <div className="text-center">
                <p className="text-slate-700">
                  Remember your password?{" "}
                  <button
                    onClick={() => switchPage("login")}
                    className="text-blue-700 hover:text-blue-800 font-semibold"
                  >
                    Sign in
                  </button>
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="text-center mt-6 text-slate-700 text-sm">
          <p>© 2024 Your Company. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default AuthSystem;
