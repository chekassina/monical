import React, { useState } from "react";
import { Sparkles, BookOpen, User, Mail, Lock, ArrowRight, UserCheck, ShieldCheck, HelpCircle } from "lucide-react";
import { UserProfile, UserRole } from "../types";

interface AuthScreenProps {
  onLoginSuccess: (user: UserProfile) => void;
  users: UserProfile[];
  onRegisterUser: (newUser: UserProfile) => void;
}

export default function AuthScreen({ onLoginSuccess, users, onRegisterUser }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>("writer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Auto-fill demo credentials
  const handleQuickDemoFill = (demoUser: UserProfile) => {
    setEmail(demoUser.email);
    setPassword("password123");
    setIsLogin(true);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isLogin) {
      // Find matching user
      const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
      if (foundUser) {
        onLoginSuccess(foundUser);
      } else {
        setError("Invalid email address. Choose from the quick demo accounts below or create a new profile.");
      }
    } else {
      // Register logic
      if (!name.trim() || !email.trim() || !password.trim()) {
        setError("Please fill out all fields.");
        return;
      }

      const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase().trim());
      if (emailExists) {
        setError("This email address is already registered.");
        return;
      }

      // Generate a new simulated user profile
      const newUser: UserProfile = {
        id: `${role}-${Date.now()}`,
        name: name.trim(),
        role,
        email: email.trim().toLowerCase(),
        avatar: role === "writer" 
          ? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120"
          : "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120",
        rating: 5.0,
        completedCount: 0,
        balance: role === "writer" ? 0.00 : 500.00 // Give clients starting budget for test orders
      };

      onRegisterUser(newUser);
      onLoginSuccess(newUser);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-4">
        {/* Brand Logo */}
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#00bcd4] text-white shadow-md">
          <BookOpen className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-3xl font-display font-bold text-neutral-800 tracking-tight">
            Monica <span className="text-cyan-500 font-bold">Writers</span>
          </h2>
          <p className="mt-2 text-sm text-neutral-500 max-w">
            Premium Academic Freelance & Bidding Workspace
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-6 shadow-xl border border-neutral-200 rounded-2xl sm:px-10 space-y-6">
          
          {/* Toggle Tabs */}
          <div className="flex border-b border-neutral-100 pb-1">
            <button
              onClick={() => { setIsLogin(true); setError(null); }}
              className={`flex-1 pb-3 text-sm font-semibold border-b-2 text-center transition-all ${
                isLogin 
                  ? "border-cyan-500 text-cyan-600" 
                  : "border-transparent text-neutral-400 hover:text-neutral-600"
              }`}
            >
              Sign In Account
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(null); }}
              className={`flex-1 pb-3 text-sm font-semibold border-b-2 text-center transition-all ${
                !isLogin 
                  ? "border-cyan-500 text-cyan-600" 
                  : "border-transparent text-neutral-400 hover:text-neutral-600"
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-xl text-xs flex items-start gap-2">
              <Mail className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Register Specific Name Field */}
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">
                  Your Full Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Kelvin Mutua"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-neutral-900 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  />
                </div>
              </div>
            )}

            {/* Email field */}
            <div>
              <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. writer@monicawriters.com"
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-neutral-900 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>
            </div>

            {/* Password field */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                  Password
                </label>
                {isLogin && (
                  <span className="text-[10px] text-neutral-400 font-medium">Auto-authorized</span>
                )}
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-neutral-900 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>
            </div>

            {/* Register Specific Role Selector */}
            {!isLogin && (
              <div className="pt-2">
                <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">
                  Select Your Platform Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("writer")}
                    className={`p-3 text-xs font-semibold rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                      role === "writer"
                        ? "bg-cyan-500 text-white border-cyan-500 shadow-sm"
                        : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100"
                    }`}
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Academic Writer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("client")}
                    className={`p-3 text-xs font-semibold rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                      role === "client"
                        ? "bg-cyan-500 text-white border-cyan-500 shadow-sm"
                        : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100"
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Client / Student</span>
                  </button>
                </div>
                <p className="text-[10px] text-neutral-400 mt-2">
                  {role === "writer" 
                    ? "Writers get access to KSH dashboard metrics, active bidding desk, and instant M-Pesa cash-outs."
                    : "Clients can post custom academic guidelines and hold contract funds safely in Monica Escrow."
                  }
                </p>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold py-3 px-4 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5"
            >
              <span>{isLogin ? "Sign In to Workspace" : "Register New Account"}</span>
              <ArrowRight className="w-4 h-4 text-cyan-400" />
            </button>

          </form>

          {/* Quick Demo Accounts Selection */}
          <div className="border-t border-neutral-100 pt-5 space-y-3">
            <span className="text-[10px] uppercase tracking-wider font-bold text-neutral-400 block text-center">
              Quick Test Passports
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleQuickDemoFill(u)}
                  className="flex items-center justify-between p-2.5 bg-neutral-50 hover:bg-cyan-50/50 border border-neutral-200 hover:border-cyan-300 rounded-xl transition-all text-left group"
                >
                  <div className="flex items-center gap-2">
                    <img src={u.avatar} className="w-6 h-6 rounded-full object-cover shrink-0" alt="" />
                    <div className="min-w-0">
                      <p className="font-semibold text-neutral-700 truncate max-w-[120px]">{u.name}</p>
                      <p className="text-[9px] text-neutral-400 capitalize">{u.role}</p>
                    </div>
                  </div>
                  <span className="text-[9px] text-neutral-400 font-bold group-hover:text-cyan-500">
                    Use
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-neutral-50 p-4 border border-neutral-200/60 rounded-xl text-[11px] text-neutral-500 space-y-1.5">
            <p className="font-bold text-neutral-700 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-500" /> Secure Bidding Environment
            </p>
            <p className="leading-relaxed">
              We secure academic transactions via escrow. Your login session is preserved locally in your browser sandbox.
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}
