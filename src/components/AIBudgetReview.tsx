"use client";
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { 
  Brain, 
  CheckCircle, 
  TrendingUp, 
  DollarSign,
  Sparkles,
  AlertCircle,
  RefreshCw,
  ChevronRight,
  Lightbulb,
  MapPin
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationContext';
import { LocationSetup } from './LocationSetup';

interface BudgetRecommendation {
  category: string;
  categoryId: string;
  recommendedAmount: number;
  currentAverage: number;
  confidence: number;
  reasoning: string;
  savingsOpportunity?: number;
}

interface AIAnalysis {
  totalMonthlyIncome: number;
  totalMonthlySpending: number;
  recommendations: BudgetRecommendation[];
  savingsRate: number;
  healthScore: number;
  insights: string[];
}

export function AIBudgetReview({ onBudgetsGenerated }: { onBudgetsGenerated?: () => void }) {
  const { session } = useAuth();
  const { addNotification } = useNotifications();
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [adjustments, setAdjustments] = useState<Record<string, number>>({});
  const [userLocation, setUserLocation] = useState<any>(null);
  const [taxProfile, setTaxProfile] = useState<any>(null);
  const [showLocationSetup, setShowLocationSetup] = useState(false);
  const [hasLocation, setHasLocation] = useState(false);

  useEffect(() => {
    const fetchLocationData = async () => {
      try {
        const response = await fetch('/api/user/location', {
          headers: {
            ...(session?.access_token ? { 'Authorization': `Bearer ${session.access_token}` } : {})
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.location && data.location.state) {
            setUserLocation(data.location);
            setTaxProfile(data.taxProfile);
            setHasLocation(true);
          }
        }
      } catch (error) {
        console.error('Error fetching location:', error);
      }
    };

    if (session) {
      fetchLocationData();
    }
  }, [session]);

  const handleLocationSave = async (location: any, taxProfile: any) => {
    try {
      const response = await fetch('/api/user/location', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { 'Authorization': `Bearer ${session.access_token}` } : {})
        },
        body: JSON.stringify({ location, taxProfile })
      });

      if (response.ok) {
        setUserLocation(location);
        setTaxProfile(taxProfile);
        setHasLocation(true);
        setShowLocationSetup(false);
        
        setTimeout(() => runAnalysis(), 500);
      }
    } catch (error) {
      console.error('Error saving location:', error);
      addNotification({
        type: 'error',
        title: 'Save Failed',
        message: 'Failed to save location. Please try again.'
      });
    }
  };

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/ai-budget/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { 'Authorization': `Bearer ${session.access_token}` } : {})
        },
        body: JSON.stringify({ 
          monthsToAnalyze: 6,
          location: userLocation,
          taxProfile: taxProfile
        })
      });

      if (!response.ok) throw new Error('Failed to analyze spending');

      const data = await response.json();
      setAnalysis(data);
      
      const initialAdjustments: Record<string, number> = {};
      data.recommendations.forEach((rec: BudgetRecommendation) => {
        initialAdjustments[rec.category] = rec.recommendedAmount;
      });
      setAdjustments(initialAdjustments);

    } catch (error) {
      console.error('Error analyzing budget:', error);
      addNotification({
        type: 'error',
        title: 'Analysis Failed',
        message: 'Failed to analyze your spending. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const generateBudgets = async () => {
    if (!analysis) return;

    setGenerating(true);
    try {
      const adjustedRecommendations = analysis.recommendations.map(rec => ({
        ...rec,
        recommendedAmount: adjustments[rec.category] || rec.recommendedAmount
      }));

      const response = await fetch('/api/ai-budget/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { 'Authorization': `Bearer ${session.access_token}` } : {})
        },
        body: JSON.stringify({
          recommendations: adjustedRecommendations,
          month: new Date().toISOString().slice(0, 7)
        })
      });

      if (!response.ok) throw new Error('Failed to generate budgets');

      const data = await response.json();
      
      addNotification({
        type: 'success',
        title: 'Budgets Created! 🎉',
        message: `${data.count} AI-optimized budgets created for this month.`
      });

      if (onBudgetsGenerated) {
        onBudgetsGenerated();
      }

    } catch (error) {
      console.error('Error generating budgets:', error);
      addNotification({
        type: 'error',
        title: 'Generation Failed',
        message: 'Failed to create budgets. Please try again.'
      });
    } finally {
      setGenerating(false);
    }
  };

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 0.85) return 'High Confidence';
    if (confidence >= 0.70) return 'Medium Confidence';
    return 'Low Confidence';
  };

  if (showLocationSetup) {
    return <LocationSetup onSave={handleLocationSave} onSkip={() => setShowLocationSetup(false)} initialData={{ location: userLocation, taxProfile }} />;
  }

  if (!analysis) {
    return (
      <div
        className="neon-glass p-8"
        style={{
          background: `
            radial-gradient(120% 120% at 10% 10%, rgba(56,189,248,0.18), transparent 60%),
            radial-gradient(120% 120% at 90% 0%, rgba(129,140,248,0.18), transparent 65%),
            linear-gradient(135deg, rgba(2,6,23,0.95) 0%, rgba(15,23,42,0.9) 50%, rgba(15,23,42,0.98) 100%)
          `,
          backdropFilter: 'blur(26px)',
          WebkitBackdropFilter: 'blur(26px)',
          border: '1px solid rgba(56,189,248,0.45)',
          borderRadius: '18px',
          boxShadow:
            '0 18px 55px rgba(15,23,42,0.95), 0 0 0 1px rgba(56,189,248,0.25), inset 0 1px 0 rgba(255,255,255,0.18)',
        }}
      >
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-purple-500/20 flex items-center justify-center">
            <Brain className="w-10 h-10 text-purple-400" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-3">AI-Powered Budget Assistant</h3>
          <p className="text-white/70 mb-6 max-w-md mx-auto">
            Let AI analyze your last 6 months of spending and create optimized budgets automatically.
            {hasLocation && userLocation && (
              <span className="block mt-2 text-blue-400">
                📍 Optimized for {userLocation.city}, {userLocation.state}
              </span>
            )}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={runAnalysis}
              disabled={loading}
              className="gradient-core-accent text-white font-semibold px-8 py-3 rounded-lg flex items-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Analyzing Your Spending...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Analyze & Create Budget
                </>
              )}
            </Button>
            {!hasLocation && (
              <Button
                onClick={() => setShowLocationSetup(true)}
                variant="secondary"
                className="px-6 py-3 bg-blue-500/20 border-blue-500/30 text-blue-400 hover:bg-blue-500/30 flex items-center gap-2"
              >
                <MapPin className="w-5 h-5" />
                Add Location for Tax Optimization
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="neon-glass p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
              <Brain className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">AI Analysis Complete</h3>
              <p className="text-white/70 text-sm">Based on 6 months of spending</p>
            </div>
          </div>
          <div className="text-right">
            <div className={`text-3xl font-bold ${getHealthColor(analysis.healthScore)}`}>
              {analysis.healthScore}
            </div>
            <div className="text-white/70 text-sm">Health Score</div>
          </div>
        </div>

        {}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 rounded-lg bg-white/5">
            <div className="text-2xl font-bold text-green-400">
              ${analysis.totalMonthlyIncome.toFixed(0)}
            </div>
            <div className="text-white/70 text-sm mt-1">Avg Income</div>
          </div>
          <div className="text-center p-4 rounded-lg bg-white/5">
            <div className="text-2xl font-bold text-blue-400">
              ${analysis.totalMonthlySpending.toFixed(0)}
            </div>
            <div className="text-white/70 text-sm mt-1">Avg Spending</div>
          </div>
          <div className="text-center p-4 rounded-lg bg-white/5">
            <div className={`text-2xl font-bold ${analysis.savingsRate > 10 ? 'text-green-400' : 'text-yellow-400'}`}>
              {analysis.savingsRate.toFixed(1)}%
            </div>
            <div className="text-white/70 text-sm mt-1">Savings Rate</div>
          </div>
        </div>

        {}
        {analysis.insights.length > 0 && (
          <div className="space-y-2">
            {analysis.insights.map((insight, index) => (
              <div key={index} className="flex items-start gap-2 p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
                <Lightbulb className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
                <p className="text-white/90 text-sm">{insight}</p>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {}
      {(analysis as any).taxOptimization && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="neon-glass p-6"
        >
          <CardHeader className="!p-0 mb-4">
            <CardTitle className="text-white flex items-center gap-2">
              <DollarSign className="w-6 h-6 text-green-400" />
              Tax Optimization Opportunities
            </CardTitle>
            <p className="text-white/70 text-sm mt-1">
              Based on your {userLocation?.city}, {userLocation?.state} location
            </p>
          </CardHeader>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
              <div className="text-sm text-white/70 mb-1">Total Tax Burden</div>
              <div className="text-2xl font-bold text-red-400">
                ${((analysis as any).taxOptimization.currentSituation.totalTaxBurden).toLocaleString()}
              </div>
              <div className="text-xs text-white/60 mt-1">
                {((analysis as any).taxOptimization.currentSituation.effectiveTaxRate).toFixed(1)}% effective rate
              </div>
            </div>
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30">
              <div className="text-sm text-white/70 mb-1">Potential Savings</div>
              <div className="text-2xl font-bold text-green-400">
                ${((analysis as any).taxOptimization.recommendations.reduce((sum: number, r: any) => sum + r.potentialSavings, 0)).toLocaleString()}
              </div>
              <div className="text-xs text-white/60 mt-1">per year with optimization</div>
            </div>
          </div>

          <div className="space-y-2">
            {(analysis as any).taxOptimization.recommendations.map((rec: any, index: number) => (
              <div key={index} className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        rec.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                        rec.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {rec.priority.toUpperCase()}
                      </span>
                      <span className="text-white font-medium">{rec.category}</span>
                    </div>
                    <p className="text-white/80 text-sm">{rec.action}</p>
                    <p className="text-white/60 text-xs mt-1">{rec.reasoning}</p>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-lg font-bold text-green-400">
                      +${rec.potentialSavings.toLocaleString()}
                    </div>
                    <div className="text-xs text-white/60">saved/year</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="neon-glass p-6"
      >
        <CardHeader className="!p-0 mb-4">
          <CardTitle className="text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-purple-400" />
            Recommended Budgets
          </CardTitle>
          <p className="text-white/70 text-sm mt-1">
            Review and adjust as needed, then approve to create your budgets
          </p>
        </CardHeader>

        <CardContent className="!p-0">
          <div className="space-y-3">
            {analysis.recommendations.map((rec, index) => (
              <motion.div
                key={rec.category}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 rounded-lg bg-white/5 border border-white/10 hover:border-purple-500/30 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-white font-semibold">{rec.category}</h4>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        rec.confidence > 0.85 ? 'bg-green-500/20 text-green-400' :
                        rec.confidence > 0.70 ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-gray-500/20 text-gray-400'
                      }`}>
                        {getConfidenceLabel(rec.confidence)}
                      </span>
                    </div>
                    <p className="text-white/60 text-sm mt-1">{rec.reasoning}</p>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-2xl font-bold text-purple-400">
                      ${(adjustments[rec.category] || rec.recommendedAmount).toFixed(0)}
                    </div>
                    <div className="text-white/60 text-sm">per month</div>
                  </div>
                </div>

                {}
                <div className="mt-3">
                  <input
                    type="range"
                    min={Math.floor(rec.recommendedAmount * 0.5)}
                    max={Math.ceil(rec.recommendedAmount * 1.5)}
                    value={adjustments[rec.category] || rec.recommendedAmount}
                    onChange={(e) => setAdjustments({
                      ...adjustments,
                      [rec.category]: Number(e.target.value)
                    })}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer"
                    style={{
                      background: `linear-gradient(to right, rgb(168 85 247) 0%, rgb(168 85 247) ${
                        ((adjustments[rec.category] || rec.recommendedAmount) - rec.recommendedAmount * 0.5) / 
                        (rec.recommendedAmount * 1.5 - rec.recommendedAmount * 0.5) * 100
                      }%, rgba(255,255,255,0.1) ${
                        ((adjustments[rec.category] || rec.recommendedAmount) - rec.recommendedAmount * 0.5) / 
                        (rec.recommendedAmount * 1.5 - rec.recommendedAmount * 0.5) * 100
                      }%, rgba(255,255,255,0.1) 100%)`
                    }}
                  />
                  <div className="flex justify-between text-xs text-white/50 mt-1">
                    <span>50%</span>
                    <span>Recommended</span>
                    <span>150%</span>
                  </div>
                </div>

                {rec.savingsOpportunity && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-green-400">
                    <TrendingUp className="w-4 h-4" />
                    Potential to save ${rec.savingsOpportunity}/month
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {}
          <div className="flex gap-3 mt-6">
            <Button
              onClick={generateBudgets}
              disabled={generating}
              className="flex-1 gradient-core-accent text-white font-semibold px-6 py-3 rounded-lg flex items-center justify-center gap-2"
            >
              {generating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Creating Budgets...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Approve & Create Budgets
                </>
              )}
            </Button>
            <Button
              onClick={runAnalysis}
              variant="secondary"
              className="px-6 py-3 bg-white/5 border-white/20 text-white hover:bg-white/10 flex items-center gap-2"
            >
              <RefreshCw className="w-5 h-5" />
              Re-analyze
            </Button>
          </div>
        </CardContent>
      </motion.div>
    </div>
  );
}

