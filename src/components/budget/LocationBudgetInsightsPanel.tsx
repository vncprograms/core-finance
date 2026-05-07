"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { useLocationBudgetInsights } from "@/hooks/useLocationBudgetInsights";
import { motion } from "framer-motion";
import {
  MapPin,
  TrendingUp,
  TrendingDown,
  Receipt,
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  DollarSign,
} from "lucide-react";

interface LocationBudgetInsightsPanelProps {
  month?: string;
}

export function LocationBudgetInsightsPanel({ month }: LocationBudgetInsightsPanelProps) {
  const {
    loading,
    hasLocation,
    locationProfile,
    normalizedBudgets,
    postTaxSpending,
    alerts,
    summaryInsights,
  } = useLocationBudgetInsights(month);

  if (loading) {
    return (
      <Card className="neon-glass">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-blue-500/40 border-t-blue-400 rounded-full animate-spin" />
            <span className="text-white/40 text-sm">Loading location insights...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!hasLocation) {
    return (
      <Card className="neon-glass border-dashed border-white/10">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-white/30 mt-0.5 shrink-0" />
            <div>
              <p className="text-white/50 text-sm">
                Set your city and state in <a href="/settings" className="text-blue-400 hover:text-blue-300 underline">Settings</a> to unlock location-aware budget insights — see how your budgets compare to local costs, post-tax spending, and more.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!locationProfile) return null;

  const overallPct = Math.round((locationProfile.overallCostIndex - 1) * 100);
  const isExpensive = overallPct > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {}
      <Card className="neon-glass overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/[0.04] to-violet-600/[0.04]" />
        <CardHeader className="relative pb-2">
          <CardTitle className="text-white flex items-center gap-2 text-sm font-semibold">
            <MapPin className="w-4 h-4 text-blue-400" />
            {locationProfile.city}, {locationProfile.state}
            <span className="ml-auto text-[11px] font-normal text-white/30 uppercase tracking-wider">
              {locationProfile.metroClassification}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="relative pt-0 pb-4">
          {}
          <div className="flex flex-wrap gap-2 mb-4">
            <IndexChip
              label="Overall"
              value={locationProfile.overallCostIndex}
              icon={isExpensive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            />
            <IndexChip label="Groceries" value={locationProfile.groceryIndex} />
            <IndexChip label="Gas" value={locationProfile.gasIndex} />
            <IndexChip label="Sales Tax" value={locationProfile.salesTaxRate * 100} suffix="%" isRate />
            <IndexChip label="Rent Median" value={locationProfile.rentMedian} prefix="$" isRate />
          </div>

          {}
          {summaryInsights.length > 0 && (
            <div className="space-y-2">
              {summaryInsights.map((insight, i) => (
                <div key={i} className="flex items-start gap-2 text-[13px] text-white/50 leading-relaxed">
                  <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-blue-400/50" />
                  <span>{insight}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {}
      {normalizedBudgets.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {}
          <Card className="neon-glass">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-semibold flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                Budget vs. Local Costs
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              {normalizedBudgets.map((nb, i) => (
                <div key={i} className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white/70 text-xs truncate">{nb.category}</span>
                      <TightnessLabel label={nb.tightnessLabel} />
                    </div>
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="text-white/40">
                        ${nb.userBudget} local = ${nb.nationalEquivalent} national
                      </span>
                      {nb.localIndex !== 1 && (
                        <span className={`${nb.localIndex > 1 ? 'text-amber-400/60' : 'text-emerald-400/60'}`}>
                          ({nb.localIndex > 1 ? '+' : ''}{Math.round((nb.localIndex - 1) * 100)}%)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {}
          <Card className="neon-glass">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-semibold flex items-center gap-2">
                <Receipt className="w-4 h-4 text-amber-400" />
                Post-Tax Spending Reality
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              {postTaxSpending.map((pt, i) => (
                <div key={i} className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-white/70 text-xs truncate">{pt.category}</span>
                      <span className="text-white text-xs font-medium">
                        ${pt.effectiveAmount.toFixed(0)}
                        {pt.taxAmount > 0 && (
                          <span className="text-amber-400/60 ml-1 text-[10px]">
                            (+${pt.taxAmount.toFixed(0)} tax)
                          </span>
                        )}
                      </span>
                    </div>
                    {pt.isTaxExempt ? (
                      <span className="text-emerald-400/50 text-[10px]">
                        ✓ {pt.exemptionNote || 'Tax exempt'}
                      </span>
                    ) : pt.exemptionNote ? (
                      <span className="text-amber-400/40 text-[10px]">{pt.exemptionNote}</span>
                    ) : (
                      <span className="text-white/25 text-[10px]">
                        {(pt.applicableTaxRate * 100).toFixed(2)}% sales tax applied
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {postTaxSpending.length > 0 && (
                <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between">
                  <span className="text-white/40 text-[11px]">Total tax impact</span>
                  <span className="text-amber-400/70 text-xs font-medium">
                    +${postTaxSpending.reduce((sum, p) => sum + p.taxAmount, 0).toFixed(2)}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {}
      {alerts.filter(a => a.alertLevel !== 'safe').length > 0 && (
        <Card className="neon-glass border-amber-500/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-sm font-semibold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              Budget Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-2">
            {alerts
              .filter(a => a.alertLevel !== 'safe')
              .map((alert, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-2 p-2.5 rounded-lg text-xs ${
                    alert.alertLevel === 'exceeded'
                      ? 'bg-red-500/[0.08] border border-red-500/10'
                      : alert.alertLevel === 'danger'
                      ? 'bg-amber-500/[0.08] border border-amber-500/10'
                      : 'bg-white/[0.02] border border-white/[0.04]'
                  }`}
                >
                  {alert.alertLevel === 'exceeded' ? (
                    <XCircle className="w-3.5 h-3.5 text-red-400 mt-0.5 shrink-0" />
                  ) : alert.alertLevel === 'danger' ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                  ) : (
                    <CheckCircle className="w-3.5 h-3.5 text-white/30 mt-0.5 shrink-0" />
                  )}
                  <span className="text-white/60 leading-relaxed">{alert.message}</span>
                </div>
              ))}
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}


function IndexChip({
  label,
  value,
  icon,
  prefix,
  suffix,
  isRate,
}: {
  label: string;
  value: number;
  icon?: React.ReactNode;
  prefix?: string;
  suffix?: string;
  isRate?: boolean;
}) {
  const isAbove = !isRate && value > 1;
  const isBelow = !isRate && value < 1;

  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.06] text-[11px]">
      {icon && <span className={isAbove ? 'text-amber-400/60' : 'text-emerald-400/60'}>{icon}</span>}
      <span className="text-white/35">{label}</span>
      <span className={`font-medium ${
        isRate ? 'text-white/60' : isAbove ? 'text-amber-400/70' : isBelow ? 'text-emerald-400/70' : 'text-white/60'
      }`}>
        {prefix}{isRate ? value.toFixed(value < 10 ? 2 : 0) : (value * 100).toFixed(0)}{suffix || (!isRate ? '' : '')}
        {!isRate && !suffix && !prefix && '%'}
      </span>
    </div>
  );
}

function TightnessLabel({ label }: { label: string }) {
  const config: Record<string, { text: string; color: string }> = {
    very_tight: { text: 'Very Tight', color: 'text-red-400/70 bg-red-500/10 border-red-500/10' },
    tight: { text: 'Tight', color: 'text-amber-400/70 bg-amber-500/10 border-amber-500/10' },
    moderate: { text: 'Moderate', color: 'text-blue-400/70 bg-blue-500/10 border-blue-500/10' },
    comfortable: { text: 'Comfortable', color: 'text-emerald-400/70 bg-emerald-500/10 border-emerald-500/10' },
    generous: { text: 'Generous', color: 'text-violet-400/70 bg-violet-500/10 border-violet-500/10' },
  };

  const c = config[label] || config.moderate;

  return (
    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${c.color}`}>
      {c.text}
    </span>
  );
}
