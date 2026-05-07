"use client";
import { AuthGuard } from "@/components/AuthGuard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { 
  User, 
  Bell, 
  Shield, 
  Key,
  Trash2,
  Save,
  Eye,
  EyeOff,
  LogOut,
  CreditCard
} from "lucide-react";
import SubscriptionManagement from "@/components/SubscriptionManagement";
import { useState, useEffect } from "react";

export default function SettingsPage() {
  const { user, session, signOut, updateProfile, updatePassword, deleteAccount } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.user_metadata?.full_name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [budgetEmailAlerts, setBudgetEmailAlerts] = useState(true);
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifMessage, setNotifMessage] = useState('');

  const getAuthHeaders = (): Record<string, string> =>
    session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {};

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const res = await fetch('/api/user-preferences', { headers: getAuthHeaders() });
        if (res.ok) {
          const data = await res.json();
          if (data.budget_alerts?.emailNotifications !== undefined) {
            setBudgetEmailAlerts(data.budget_alerts.emailNotifications);
          }
        }
      } catch {  }
    };
    load();
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSaveNotifications = async () => {
    setNotifLoading(true);
    setNotifMessage('');
    try {
      const res = await fetch('/api/user-preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ budget_alerts: { emailNotifications: budgetEmailAlerts } }),
      });
      if (res.ok) {
        setNotifMessage('Preferences saved.');
        setTimeout(() => setNotifMessage(''), 3000);
      }
    } catch {  } finally {
      setNotifLoading(false);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { error } = await updateProfile({ full_name: formData.fullName });
      if (error) {
        setError(error instanceof Error ? error.message : 'Failed to update profile. Please try again.');
      } else {
        setMessage('Profile updated successfully!');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    if (formData.newPassword !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      const { error } = await updatePassword(formData.newPassword);
      if (error) {
        setError(error instanceof Error ? error.message : 'Failed to update password. Please try again.');
      } else {
        setMessage('Password updated successfully!');
        setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      return;
    }

    setLoading(true);
    try {
      const { error } = await deleteAccount();
      if (error) {
        setError(error instanceof Error ? error.message : 'Failed to delete account. Please try again.');
      } else {
        await signOut();
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <AuthGuard>
      <div className="min-h-screen p-4 sm:p-6">
        <div className="mx-auto max-w-5xl">
          <div className="space-y-6">
              {}
              <motion.div 
                initial={{ opacity: 0, y: 12 }} 
                animate={{ opacity: 1, y: 0 }}
              >
                <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight mb-1">Settings</h1>
                <p className="text-white/40 text-xs sm:text-sm">Manage your account and preferences</p>
              </motion.div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="lg:col-span-1"
                >
                  <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-4">
                    <nav className="space-y-1">
                        {tabs.map((tab) => {
                          const IconComponent = tab.icon;
                          return (
                            <button
                              key={tab.id}
                              onClick={() => setActiveTab(tab.id)}
                              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200 ${
                                activeTab === tab.id
                                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                  : 'text-white/70 hover:text-white hover:bg-white/5'
                              }`}
                            >
                              <IconComponent className="w-5 h-5" />
                              <span>{tab.label}</span>
                            </button>
                          );
                        })}
                      </nav>
                  </div>
                </motion.div>

                {}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 }}
                  className="lg:col-span-3"
                >
                  <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-6 sm:p-8">
                      {}
                      {activeTab === 'profile' && (
                        <div>
                          <CardTitle className="text-white text-2xl font-bold mb-6 flex items-center gap-3">
                            <User className="w-7 h-7 text-blue-400" />
                            Profile Information
                          </CardTitle>
                          
                          <form onSubmit={handleProfileUpdate} className="space-y-6">
                            <div>
                              <label className="block text-sm font-medium text-white/90 mb-2">
                                Full Name
                              </label>
                              <input
                                type="text"
                                value={formData.fullName}
                                onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200"
                                placeholder="Enter your full name"
                              />
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-white/90 mb-2">
                                Email Address
                              </label>
                              <input
                                type="email"
                                value={formData.email}
                                disabled
                                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white/70 cursor-not-allowed"
                              />
                              <p className="text-white/50 text-sm mt-1">Email cannot be changed</p>
                            </div>

                            {error && (
                              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                                <p className="text-red-300 text-sm">{error}</p>
                              </div>
                            )}

                            {message && (
                              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                                <p className="text-green-300 text-sm">{message}</p>
                              </div>
                            )}

                            <Button
                              type="submit"
                              disabled={loading}
                              className="gradient-core-accent font-semibold px-6 py-3"
                            >
                              {loading ? (
                                <div className="flex items-center gap-2">
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black"></div>
                                  <span>Saving...</span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <Save className="w-4 h-4" />
                                  <span>Save Changes</span>
                                </div>
                              )}
                            </Button>
                          </form>
                        </div>
                      )}

                      {}
                      {activeTab === 'subscription' && (
                        <div>
                          <CardTitle className="text-white text-2xl font-bold mb-6 flex items-center gap-3">
                            <CreditCard className="w-7 h-7 text-blue-400" />
                            Subscription Management
                          </CardTitle>
                          
                          <SubscriptionManagement />
                        </div>
                      )}

                      {}
                      {activeTab === 'security' && (
                        <div>
                          <CardTitle className="text-white text-2xl font-bold mb-6 flex items-center gap-3">
                            <Shield className="w-7 h-7 text-blue-400" />
                            Security Settings
                          </CardTitle>
                          
                          <form onSubmit={handlePasswordUpdate} className="space-y-6">
                            <div>
                              <label className="block text-sm font-medium text-white/90 mb-2">
                                New Password
                              </label>
                              <div className="relative">
                                <input
                                  type={showPassword ? 'text' : 'password'}
                                  value={formData.newPassword}
                                  onChange={(e) => setFormData(prev => ({ ...prev, newPassword: e.target.value }))}
                                  className="w-full px-4 py-3 pr-12 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200"
                                  placeholder="Enter new password"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPassword(!showPassword)}
                                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white/70 transition-colors"
                                >
                                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-white/90 mb-2">
                                Confirm New Password
                              </label>
                              <input
                                type="password"
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200"
                                placeholder="Confirm new password"
                              />
                            </div>

                            {error && (
                              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                                <p className="text-red-300 text-sm">{error}</p>
                              </div>
                            )}

                            {message && (
                              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                                <p className="text-green-300 text-sm">{message}</p>
                              </div>
                            )}

                            <Button
                              type="submit"
                              disabled={loading}
                              className="gradient-core-accent font-semibold px-6 py-3"
                            >
                              {loading ? (
                                <div className="flex items-center gap-2">
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black"></div>
                                  <span>Updating...</span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <Key className="w-4 h-4" />
                                  <span>Update Password</span>
                                </div>
                              )}
                            </Button>
                          </form>

                          {}
                          <div className="mt-12 pt-8 border-t border-white/10">
                            <h3 className="text-white font-semibold text-lg mb-4 text-red-400">Danger Zone</h3>
                            <div className="p-6 bg-red-500/5 border border-red-500/20 rounded-lg">
                              <h4 className="text-white font-medium mb-2">Delete Account</h4>
                              <p className="text-white/70 text-sm mb-4">
                                Permanently delete your account and all associated data. This action cannot be undone.
                              </p>
                              <Button
                                onClick={handleDeleteAccount}
                                disabled={loading}
                                className="bg-red-500 hover:bg-red-600 text-white font-semibold px-6 py-3"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete Account
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}

                      {}
                      {activeTab === 'notifications' && (
                        <div>
                          <CardTitle className="text-white text-2xl font-bold mb-6 flex items-center gap-3">
                            <Bell className="w-7 h-7 text-indigo-400" />
                            Notification Preferences
                          </CardTitle>

                          <div className="space-y-4">
                            <p className="text-white/50 text-sm">Control which alerts Core Finance sends to your email.</p>

                            {}
                            <div className="flex items-center justify-between p-5 bg-white/[0.04] border border-white/[0.08] rounded-xl">
                              <div>
                                <h4 className="text-white font-medium text-sm">Budget alert emails</h4>
                                <p className="text-white/50 text-xs mt-0.5">
                                  Receive an email when you hit 80% or exceed a budget limit.
                                </p>
                              </div>
                              <button
                                onClick={() => setBudgetEmailAlerts(v => !v)}
                                className={`relative inline-flex w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${
                                  budgetEmailAlerts ? 'bg-indigo-600' : 'bg-white/[0.12]'
                                }`}
                                role="switch"
                                aria-checked={budgetEmailAlerts}
                              >
                                <span className={`inline-block w-4 h-4 rounded-full bg-white shadow transform transition-transform duration-200 my-1 ${
                                  budgetEmailAlerts ? 'translate-x-6' : 'translate-x-1'
                                }`} />
                              </button>
                            </div>

                            {notifMessage && (
                              <p className="text-emerald-400 text-xs">{notifMessage}</p>
                            )}

                            <button
                              onClick={handleSaveNotifications}
                              disabled={notifLoading}
                              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium disabled:opacity-50 transition-all"
                            >
                              {notifLoading ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                              ) : (
                                <Save className="w-4 h-4" />
                              )}
                              Save preferences
                            </button>
                          </div>
                        </div>
                      )}

                  </div>
                </motion.div>
              </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}