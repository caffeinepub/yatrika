import { CheckCircle, Eye, EyeOff, Train, UserPlus } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useAuth } from "../context/AuthContext";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    contact: "",
    address: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.contact) {
      setError("Please fill in all required fields.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    const phoneRegex = /^[\d\s\-+()]{7,15}$/;
    if (!phoneRegex.test(form.contact)) {
      setError("Please enter a valid contact number.");
      return;
    }
    setSaving(true);
    setError("");
    await new Promise((r) => setTimeout(r, 600));
    const result = register({
      name: form.name,
      email: form.email,
      password: form.password,
      contact: form.contact,
      address: form.address,
    });
    setSaving(false);
    if (!result.success) {
      setError(result.error || "Registration failed.");
    } else {
      setSuccess(true);
      setTimeout(() => navigate("/dashboard"), 1500);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center px-4">
        <div
          data-ocid="register.success_state"
          className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center"
        >
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900">Account Created!</h2>
          <p className="text-gray-600 text-sm mt-2">
            Welcome to YATRIKA. Redirecting to your dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-blue-700 flex items-center justify-center mx-auto mb-4">
            <Train className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-blue-900">
            Create Your Account
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Join YATRIKA and start booking trains
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div>
            <Label htmlFor="reg-name">
              Full Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="reg-name"
              data-ocid="register.name_input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Enter your full name"
              autoComplete="name"
              required
              className="mt-1"
            />
          </div>

          {/* Email */}
          <div>
            <Label htmlFor="reg-email">
              Email Address <span className="text-red-500">*</span>
            </Label>
            <Input
              id="reg-email"
              type="email"
              data-ocid="register.email_input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="your@email.com"
              autoComplete="email"
              required
              className="mt-1"
            />
          </div>

          {/* Contact */}
          <div>
            <Label htmlFor="reg-contact">
              Contact Number <span className="text-red-500">*</span>
            </Label>
            <Input
              id="reg-contact"
              type="tel"
              data-ocid="register.contact_input"
              value={form.contact}
              onChange={(e) => setForm({ ...form, contact: e.target.value })}
              placeholder="+91 9876543210"
              autoComplete="tel"
              required
              className="mt-1"
            />
          </div>

          {/* Password */}
          <div>
            <Label htmlFor="reg-password">
              Password <span className="text-red-500">*</span>
            </Label>
            <div className="relative mt-1">
              <Input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                data-ocid="register.password_input"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min. 6 characters"
                autoComplete="new-password"
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <Label htmlFor="reg-confirm">
              Confirm Password <span className="text-red-500">*</span>
            </Label>
            <div className="relative mt-1">
              <Input
                id="reg-confirm"
                type={showConfirm ? "text" : "password"}
                data-ocid="register.confirm_password_input"
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm({ ...form, confirmPassword: e.target.value })
                }
                placeholder="Re-enter password"
                autoComplete="new-password"
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showConfirm ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Address (optional) */}
          <div>
            <Label htmlFor="reg-address">
              Address{" "}
              <span className="text-gray-400 text-xs font-normal">
                (optional)
              </span>
            </Label>
            <textarea
              id="reg-address"
              data-ocid="register.address_input"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Your address"
              rows={2}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {error && (
            <div
              data-ocid="register.error_state"
              className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={saving}
            data-ocid="register.submit_button"
            className="w-full bg-blue-700 hover:bg-blue-800 text-white h-11 text-base font-semibold"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            {saving ? "Creating Account..." : "Create Account"}
          </Button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 border-t border-gray-200" />
          <span className="text-xs text-gray-400">
            Already have an account?
          </span>
          <div className="flex-1 border-t border-gray-200" />
        </div>

        <Link to="/login">
          <Button
            variant="outline"
            data-ocid="register.login_link"
            className="w-full border-blue-200 text-blue-700 hover:bg-blue-50"
          >
            Sign In Instead
          </Button>
        </Link>
      </div>
    </div>
  );
}
