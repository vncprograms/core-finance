"use client";

import { AuthGuard } from "@/components/AuthGuard";
import SubscriptionAnalytics from "@/components/SubscriptionAnalytics";
import SubscriptionManagement from "@/components/SubscriptionManagement";
import { FeatureGate } from "@/components/FeatureGate";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { motion } from "framer-motion";
import { 
  CreditCard, 
  BarChart3, 
  Settings, 
  Crown,
  TrendingUp,
  Users,
  Target,
  AlertCircle
} from "lucide-react";
import { useState } from "react";

export default function SubscriptionPage() {
  const { user } = useAuth();
  const { subscription, isActive, planDisplayName } = useSubscription();
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'management', label: 'Management', icon: Settings },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  ];

  return (
    <AuthGuard>
      <div className="min-h-screen p-6">
        <div className="mx-auto max-w-7xl">
          <div className="neon-glass p-8" style={{
            background: `
              radial-gradient(120% 120% at 10% 10%, rgba(59,130,246,0.2), transparent 60%),
              radial-gradient(120% 120% at 90% 10%, rgba(96,165,250,0.15), transparent 60%),
              radial-gradient(120% 120% at 50% 90%, rgba(0,0,0,0.3), transparent 70%),
              linear-gradient(135deg, rgba(10,10,10,0.7) 0%, rgba(26,26,26,0.5) 50%, rgba(15,15,15,0.8) 100%)
            `,
            backdropFilter: 'blur(25px)',
            WebkitBackdropFilter: 'blur(25px)',
            border: '1px solid rgba(59, 130, 246, 0.4)',
            borderRadius: '20px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(59,130,246,0.2), inset 0 1px 0 rgba(255,255,255,0.15), 0 0 40px rgba(59,130,246,0.2)'
          }}>
            <div className="space-y-8">
              {}
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-4xl font-bold text-white mb-3">Subscription</h1>
                    <p className="text-white/90 text-lg">Manage your subscription and billing</p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <Badge className={
                      isActive 
                        ? 'bg-green-500/20 text-green-400 border-green-500/50' 
                        : 'bg-red-500/20 text-red-400 border-red-500/50'
                    }>
                      {isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    
                    <div className="text-right">
                      <div className="text-2xl font-bold text-white">{planDisplayName}</div>
                      <div className="text-white/70 text-sm">Current Plan</div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="flex space-x-1 bg-white/5 p-1 rounded-lg"
              >
                {tabs.map((tab) => {
                  const IconComponent = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-200 ${
                        activeTab === tab.id
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          : 'text-white/70 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <IconComponent className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </motion.div>

              {}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    {}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <Card className="neon-glass">
                        <CardContent className="p-6 text-center">
                          <Crown className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
                          <div className="text-2xl font-bold text-white mb-1">{planDisplayName}</div>
                          <div className="text-white/70 text-sm">Current Plan</div>
                        </CardContent>
                      </Card>

                      <Card className="neon-glass">
                        <CardContent className="p-6 text-center">
                          <CreditCard className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                          <div className="text-2xl font-bold text-white mb-1">
                            {(subscription as any)?.daysUntilRenewal || 0}
                          </div>
                          <div className="text-white/70 text-sm">Days Until Renewal</div>
                        </CardContent>
                      </Card>

                      <Card className="neon-glass">
                        <CardContent className="p-6 text-center">
                          <Users className="w-8 h-8 text-green-400 mx-auto mb-2" />
                          <div className="text-2xl font-bold text-white mb-1">
                            {subscription?.planName === 'free' ? '2' : '∞'}
                          </div>
                          <div className="text-white/70 text-sm">Account Limit</div>
                        </CardContent>
                      </Card>

                      <Card className="neon-glass">
                        <CardContent className="p-6 text-center">
                          <Target className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                          <div className="text-2xl font-bold text-white mb-1">
                            {subscription?.planName === 'free' ? '2' : '∞'}
                          </div>
                          <div className="text-white/70 text-sm">Goal Limit</div>
                        </CardContent>
                      </Card>
                    </div>

                    {}
                    <Card className="neon-glass">
                      <CardHeader>
                        <CardTitle className="text-white">Plan Features</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {['Free', 'Premium'].map((plan) => (
                            <div key={plan} className="space-y-3">
                              <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${
                                  plan === 'Free' ? 'bg-blue-500' : 'bg-yellow-500'
                                }`}></div>
                                <h3 className="text-lg font-semibold text-white">{plan}</h3>
                                {plan === planDisplayName && (
                                  <Badge className="bg-green-500/20 text-green-400 border-green-500/50">
                                    Current
                                  </Badge>
                                )}
                              </div>
                              
                              <div className="space-y-2">
                                {plan === 'Free' && (
                                  <>
                                    <div className="text-white/70 text-sm">• Up to 2 accounts</div>
                                    <div className="text-white/70 text-sm">• Up to 3 budgets</div>
                                    <div className="text-white/70 text-sm">• Up to 2 goals</div>
                                    <div className="text-white/70 text-sm">• Basic insights</div>
                                    <div className="text-white/70 text-sm">• 30-day transaction history</div>
                                  </>
                                )}
                                {plan === 'Premium' && (
                                  <>
                                    <div className="text-white/70 text-sm">• Everything in Free</div>
                                    <div className="text-white/70 text-sm">• Unlimited accounts</div>
                                    <div className="text-white/70 text-sm">• Unlimited budgets</div>
                                    <div className="text-white/70 text-sm">• Unlimited goals</div>
                                    <div className="text-white/70 text-sm">• Unlimited transaction history</div>
                                    <div className="text-white/70 text-sm">• AI-powered budget generation</div>
                                    <div className="text-white/70 text-sm">• Advanced AI insights</div>
                                    <div className="text-white/70 text-sm">• AI financial advisor chat</div>
                                    <div className="text-white/70 text-sm">• Advanced analytics</div>
                                    <div className="text-white/70 text-sm">• Export data</div>
                                    <div className="text-white/70 text-sm">• Investment tracking</div>
                                    <div className="text-white/70 text-sm">• Family sharing</div>
                                  </>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {activeTab === 'management' && (
                  <div className="space-y-6">
                    <SubscriptionManagement />
                  </div>
                )}

                {activeTab === 'analytics' && (
                  <div className="space-y-6">
                    <FeatureGate feature="hasAdvancedAnalytics" requiredPlan="premium">
                      <SubscriptionAnalytics />
                    </FeatureGate>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
