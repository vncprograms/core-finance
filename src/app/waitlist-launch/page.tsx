"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Rocket, Users, Mail, CheckCircle, XCircle, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

export default function WaitlistLaunchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [token, setToken] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0
  });
  const [entries, setEntries] = useState<any[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [launchResult, setLaunchResult] = useState<any>(null);
  const [signupUrl, setSignupUrl] = useState("https://usecorefinance.com/auth");

  useEffect(() => {
    const urlToken = searchParams.get("token");
    if (urlToken) {
      setToken(urlToken);
      verifyToken(urlToken);
    } else {
      setLoading(false);
    }
  }, [searchParams]);

  const verifyToken = async (tokenToVerify: string) => {
    try {
      const response = await fetch("/api/waitlist/verify-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: tokenToVerify }),
      });

      const data = await response.json();
      if (data.valid) {
        setAuthenticated(true);
        fetchStats();
        fetchEntries();
      } else {
        setAuthenticated(false);
      }
    } catch (error) {
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    if (token.trim()) {
      verifyToken(token.trim());
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/waitlist/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        console.log("Stats fetched:", data); // Debug log
        setStats(data);
      } else {
        console.error("Failed to fetch stats:", data);
        if (data.error?.includes('does not exist')) {
          alert('Waitlist table not found! Please run waitlist-schema.sql in Supabase.');
        }
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };

  const fetchEntries = async () => {
    setLoadingEntries(true);
    try {
      const response = await fetch("/api/waitlist/list", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        setEntries(data.entries || []);
      } else {
        console.error("Failed to fetch entries:", data);
      }
    } catch (error) {
      console.error("Failed to fetch entries:", error);
    } finally {
      setLoadingEntries(false);
    }
  };

  const handleLaunch = async () => {
    if (!signupUrl.trim()) {
      alert("Please enter a signup URL");
      return;
    }

    if (!confirm(`Are you sure you want to send launch emails to ${stats.total} waitlist members?`)) {
      return;
    }

    setLaunching(true);
    setLaunchResult(null);

    try {
      const response = await fetch("/api/waitlist/launch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          signupUrl: signupUrl.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setLaunchResult({
          success: true,
          ...data,
        });
        fetchStats();
      } else {
        setLaunchResult({
          success: false,
          error: data.error || "Failed to launch",
        });
      }
    } catch (error) {
      setLaunchResult({
        success: false,
        error: "Network error. Please try again.",
      });
    } finally {
      setLaunching(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-8">
        <Card className="bg-gradient-to-br from-gray-800/60 to-gray-900/60 border-white/20 max-w-md w-full">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <Lock className="w-12 h-12 text-blue-400 mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">Waitlist Launch Control</h1>
              <p className="text-white/70">Enter your access token to continue</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Access Token</label>
                <input
                  type="password"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleLogin()}
                  placeholder="Enter your secret token"
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20"
                />
              </div>

              <Button
                onClick={handleLogin}
                disabled={!token.trim()}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-bold py-3 rounded-xl"
              >
                Access Launch Control
              </Button>
            </div>

            <p className="text-white/50 text-xs text-center mt-6">
              Set WAITLIST_LAUNCH_TOKEN in your environment variables
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-screen bg-black text-white relative overflow-hidden">
      {}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-20">
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 flex items-center gap-3">
            <Rocket className="w-10 h-10 sm:w-12 sm:h-12 text-blue-400" />
            Waitlist Launch Control
          </h1>
          <p className="text-white/70 text-lg">Send launch emails to all waitlist members</p>
        </div>

        {}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 mb-10">
          <Card className="bg-gradient-to-br from-gray-800/60 to-gray-900/60 border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm mb-1">Total Waitlist</p>
                  <p className="text-3xl font-bold text-white">{stats.total}</p>
                  {stats.total === 0 && (
                    <p className="text-yellow-400 text-xs mt-1">Refresh if you just added entries</p>
                  )}
                </div>
                <Users className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-gray-800/60 to-gray-900/60 border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm mb-1">Pending Invites</p>
                  <p className="text-3xl font-bold text-white">{stats.pending}</p>
                </div>
                <Mail className="w-8 h-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {}
        <div className="mb-6 flex gap-3">
          <Button
            onClick={fetchStats}
            className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
          >
            Refresh Stats
          </Button>
          <Button
            onClick={fetchEntries}
            disabled={loadingEntries}
            className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
          >
            {loadingEntries ? "Loading..." : "Refresh List"}
          </Button>
        </div>

        {}
        <Card className="bg-gradient-to-br from-gray-800/60 to-gray-900/60 border-white/20 mb-10">
          <CardContent className="p-8 lg:p-10">
            <h2 className="text-2xl font-bold mb-6">Launch Configuration</h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Signup URL</label>
                <input
                  type="url"
                  value={signupUrl}
                  onChange={(e) => setSignupUrl(e.target.value)}
                  placeholder="https://usecorefinance.com/auth"
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20"
                />
                <p className="text-white/50 text-xs mt-2">
                  This is where users will be directed when they click "Get Started" in the email
                </p>
              </div>

              <Button
                onClick={handleLaunch}
                disabled={launching || stats.total === 0}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-4 rounded-xl text-lg disabled:opacity-50"
              >
                {launching ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2 inline" />
                    Sending Launch Emails...
                  </>
                ) : (
                  <>
                    <Rocket className="w-5 h-5 mr-2 inline" />
                    Launch to {stats.total} Waitlist Members
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {}
        {launchResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Card
              className={`${
                launchResult.success
                  ? "bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-400/30"
                  : "bg-gradient-to-br from-red-500/20 to-rose-500/20 border-red-400/30"
              } border`}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  {launchResult.success ? (
                    <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                  )}
                  <div className="flex-1">
                    <h3 className="font-bold text-lg mb-2">
                      {launchResult.success ? "Launch Successful! 🎉" : "Launch Failed"}
                    </h3>
                    {launchResult.success ? (
                      <div className="space-y-2 text-white/90">
                        <p>✅ Emails sent: {launchResult.sent}</p>
                        {launchResult.failed > 0 && (
                          <p className="text-yellow-400">⚠️ Failed: {launchResult.failed}</p>
                        )}
                        <p>Total: {launchResult.total} waitlist members</p>
                      </div>
                    ) : (
                      <p className="text-red-400">{launchResult.error}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {}
        <Card className="bg-gradient-to-br from-gray-800/60 to-gray-900/60 border-white/20 mb-10">
          <CardContent className="p-6 lg:p-8">
            <h2 className="text-2xl font-bold mb-6">Waitlist Entries ({entries.length})</h2>
            
            {loadingEntries ? (
              <div className="text-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-blue-400 mx-auto" />
                <p className="text-white/70 mt-4">Loading entries...</p>
              </div>
            ) : entries.length === 0 ? (
              <p className="text-white/70 text-center py-8">No entries found. Click "Refresh List" to load.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/20">
                      <th className="pb-3 text-sm font-semibold text-white/70">#</th>
                      <th className="pb-3 text-sm font-semibold text-white/70">Email</th>
                      <th className="pb-3 text-sm font-semibold text-white/70">Name</th>
                      <th className="pb-3 text-sm font-semibold text-white/70">Source</th>
                      <th className="pb-3 text-sm font-semibold text-white/70">Status</th>
                      <th className="pb-3 text-sm font-semibold text-white/70">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry, index) => (
                      <tr key={entry.id} className="border-b border-white/10 hover:bg-white/5">
                        <td className="py-3 text-white/90">{entry.position || index + 1}</td>
                        <td className="py-3 text-white/90">{entry.email}</td>
                        <td className="py-3 text-white/70">{entry.name || "-"}</td>
                        <td className="py-3 text-white/70 text-sm">{entry.referral_source || "-"}</td>
                        <td className="py-3">
                          {entry.signed_up ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs">
                              <CheckCircle className="w-3 h-3" />
                              Signed Up
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs">
                              <Mail className="w-3 h-3" />
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-white/60 text-sm">
                          {entry.created_at ? new Date(entry.created_at).toLocaleDateString() : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {}
        <Card className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-400/20">
          <CardContent className="p-6 lg:p-8">
            <h3 className="font-bold mb-3">How to Access This Page</h3>
            <p className="text-white/70 text-sm mb-2">
              Visit: <code className="bg-black/30 px-2 py-1 rounded">/waitlist-launch?token=YOUR_TOKEN</code>
            </p>
            <p className="text-white/50 text-xs">
              Set <code>WAITLIST_LAUNCH_TOKEN</code> in your Vercel environment variables, then use that token in the URL.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
