"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, ArrowRight, Loader2, AlertCircle, Terminal } from "lucide-react";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Redirect to admin panel
        router.push("/admin");
        router.refresh();
      } else {
        setError(data.error || "Login failed. Incorrect password.");
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 relative overflow-hidden">
      
      {/* Ambient background blur */}
      <div className="absolute w-60 h-60 rounded-full bg-cyan-500/5 blur-[100px] pointer-events-none -z-10" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm p-6 rounded-2xl glass border border-slate-900 shadow-2xl relative"
      >
        <div className="flex flex-col items-center text-center space-y-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-400 to-indigo-500 flex items-center justify-center shadow-md shadow-cyan-500/10">
            <Lock className="w-6 h-6 text-slate-950 font-bold" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-bold text-white">Admin Deck</h1>
            <p className="text-xs text-slate-500 mt-1">Unlock your portfolio control panel</p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
              Access Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-slate-950 border border-slate-900 focus:border-cyan-500/30 text-slate-200 placeholder-slate-800 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500/10 transition-all duration-300 text-center tracking-widest font-mono"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-950/20 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-6 py-3 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer text-sm shadow-md hover:shadow-cyan-400/15"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Unlocking...
              </>
            ) : (
              <>
                Unlock Panel
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center text-[10px] text-slate-600 flex items-center justify-center gap-1">
          <Terminal className="w-3.5 h-3.5 text-cyan-500/50" />
          <span>System locked. Admin credentials required.</span>
        </div>
      </motion.div>
    </div>
  );
}
