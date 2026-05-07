"use client";
import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { MapPin, Save, X, DollarSign, TrendingDown, Loader2, CheckCircle } from 'lucide-react';
import { STATE_TAX_RATES } from '@/lib/tax-rates-db';
import { useNotifications } from '@/contexts/NotificationContext';

interface LocationSetupProps {
  onSave: (location: any, taxProfile: any) => void;
  onSkip?: () => void;
  initialData?: {
    location?: any;
    taxProfile?: any;
  };
}

export function LocationSetup({ onSave, onSkip, initialData }: LocationSetupProps) {
  const { addNotification } = useNotifications();
  const [step, setStep] = useState<'location' | 'tax'>('location');
  const zipcodeLookupTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isLookingUpZipcode, setIsLookingUpZipcode] = useState(false);
  const [zipcodeLookupSuccess, setZipcodeLookupSuccess] = useState(false);
  
  const [location, setLocation] = useState({
    country: initialData?.location?.country || 'USA',
    state: initialData?.location?.state || '',
    city: initialData?.location?.city || '',
    zipCode: initialData?.location?.zipCode || ''
  });

  const [taxProfile, setTaxProfile] = useState({
    annualIncome: initialData?.taxProfile?.annualIncome || 0,
    filingStatus: initialData?.taxProfile?.filingStatus || 'single' as 'single' | 'married' | 'head_of_household',
    numDependents: initialData?.taxProfile?.numDependents || 0,
    retirement401k: initialData?.taxProfile?.retirement401k || 0,
    hsaContribution: initialData?.taxProfile?.hsaContribution || 0,
    otherDeductions: initialData?.taxProfile?.otherDeductions || 0
  });

  const lookupZipcode = async (zipcode: string) => {
    if (zipcode.length !== 5 || !/^\d{5}$/.test(zipcode)) {
      setZipcodeLookupSuccess(false);
      return;
    }

    setIsLookingUpZipcode(true);
    setZipcodeLookupSuccess(false);

    try {
      const response = await fetch(`/api/zipcode/lookup?zipcode=${zipcode}`);
      const data = await response.json();

      if (response.ok && data.success) {
        setLocation(prev => ({
          ...prev,
          city: data.city || prev.city,
          state: data.state || prev.state,
          zipCode: zipcode
        }));
        setZipcodeLookupSuccess(true);
        
        addNotification({
          type: 'success',
          title: 'Location Found!',
          message: `Found ${data.city}, ${data.state}`
        });
      } else {
        setZipcodeLookupSuccess(false);
        if (data.error && data.error !== 'Zipcode not found') {
          addNotification({
            type: 'error',
            title: 'Lookup Failed',
            message: data.error
          });
        }
      }
    } catch (error) {
      console.error('Zipcode lookup error:', error);
      setZipcodeLookupSuccess(false);
    } finally {
      setIsLookingUpZipcode(false);
    }
  };

  const handleZipcodeChange = (value: string) => {
    const cleanValue = value.replace(/\D/g, '').slice(0, 5);
    setLocation(prev => ({ ...prev, zipCode: cleanValue }));
    setZipcodeLookupSuccess(false);

    if (zipcodeLookupTimeoutRef.current) {
      clearTimeout(zipcodeLookupTimeoutRef.current);
    }

    if (cleanValue.length === 5) {
      zipcodeLookupTimeoutRef.current = setTimeout(() => {
        lookupZipcode(cleanValue);
      }, 800);
    }
  };

  useEffect(() => {
    return () => {
      if (zipcodeLookupTimeoutRef.current) {
        clearTimeout(zipcodeLookupTimeoutRef.current);
      }
    };
  }, []);

  const handleLocationNext = () => {
    if (!location.state || !location.city) {
      addNotification({
        type: 'warning',
        title: 'Missing Information',
        message: 'Please enter your state and city (or use zipcode lookup)'
      });
      return;
    }
    setStep('tax');
  };

  const handleComplete = () => {
    if (!taxProfile.annualIncome || taxProfile.annualIncome <= 0) {
      addNotification({
        type: 'warning',
        title: 'Missing Information',
        message: 'Please enter your annual income'
      });
      return;
    }

    onSave(location, taxProfile);
    addNotification({
      type: 'success',
      title: 'Location Saved! 🎉',
      message: 'Your budgets will now be optimized for your location and tax situation'
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="neon-glass p-8"
      style={{
        background: `
          radial-gradient(120% 120% at 10% 10%, rgba(59,130,246,0.15), transparent 60%),
          linear-gradient(135deg, rgba(10,10,10,0.7) 0%, rgba(26,26,26,0.5) 50%, rgba(15,15,15,0.8) 100%)
        `,
        backdropFilter: 'blur(25px)',
        WebkitBackdropFilter: 'blur(25px)',
        border: '1px solid rgba(59, 130, 246, 0.4)',
        borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.6)'
      }}
    >
      <CardHeader className="!p-0 mb-6">
        <CardTitle className="text-white flex items-center gap-2 text-2xl">
          <MapPin className="w-7 h-7 text-blue-400" />
          {step === 'location' ? 'Your Location' : 'Tax Information'}
        </CardTitle>
        <p className="text-white/70 mt-2">
          {step === 'location' 
            ? 'Help us optimize your budget for your location' 
            : 'Unlock tax-optimized recommendations'}
        </p>
      </CardHeader>

      <CardContent className="!p-0">
        {step === 'location' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">Country</label>
              <input
                type="text"
                value={location.country}
                onChange={(e) => setLocation({ ...location, country: e.target.value })}
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="USA"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">State *</label>
                <select
                  value={location.state}
                  onChange={(e) => setLocation({ ...location, state: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select State</option>
                  {STATE_TAX_RATES.map(state => (
                    <option key={state.stateCode} value={state.state}>
                      {state.state} ({state.stateCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">City *</label>
                <input
                  type="text"
                  value={location.city}
                  onChange={(e) => setLocation({ ...location, city: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="San Francisco"
                />
              </div>
            </div>

            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">
                ZIP Code
                <span className="text-white/50 text-xs ml-2 font-normal">(auto-fills city & state)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={location.zipCode}
                  onChange={(e) => handleZipcodeChange(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="94102"
                  maxLength={5}
                />
                {isLookingUpZipcode && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
                  </div>
                )}
                {zipcodeLookupSuccess && !isLookingUpZipcode && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  </div>
                )}
              </div>
              {zipcodeLookupSuccess && location.city && location.state && (
                <p className="text-green-400 text-xs mt-2 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Found: {location.city}, {location.state}
                </p>
              )}
            </div>

            {location.state && (
              <div className="mt-4 p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                <div className="flex items-start gap-2">
                  <DollarSign className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-white/90 text-sm font-medium mb-1">Tax Preview:</p>
                    <p className="text-white/70 text-sm">
                      {STATE_TAX_RATES.find(s => s.state === location.state)?.incomeTaxRate === 0 ? (
                        `🎉 ${location.state} has no state income tax!`
                      ) : (
                        `${location.state} state income tax: ${STATE_TAX_RATES.find(s => s.state === location.state)?.incomeTaxRate}%`
                      )}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <Button
                onClick={handleLocationNext}
                className="flex-1 gradient-core-accent text-white font-semibold px-6 py-3 rounded-lg"
              >
                Next: Tax Info
              </Button>
              {onSkip && (
                <Button
                  onClick={onSkip}
                  variant="secondary"
                  className="px-6 py-3 bg-white/5 border-white/20 text-white hover:bg-white/10"
                >
                  Skip
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">Annual Income *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60">$</span>
                <input
                  type="number"
                  value={taxProfile.annualIncome || ''}
                  onChange={(e) => setTaxProfile({ ...taxProfile, annualIncome: Number(e.target.value) })}
                  className="w-full pl-8 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="75000"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Filing Status</label>
                <select
                  value={taxProfile.filingStatus}
                  onChange={(e) => setTaxProfile({ ...taxProfile, filingStatus: e.target.value as any })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="single">Single</option>
                  <option value="married">Married Filing Jointly</option>
                  <option value="head_of_household">Head of Household</option>
                </select>
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Dependents</label>
                <input
                  type="number"
                  value={taxProfile.numDependents || ''}
                  onChange={(e) => setTaxProfile({ ...taxProfile, numDependents: Number(e.target.value) })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">401(k) Annual Contribution</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60">$</span>
                  <input
                    type="number"
                    value={taxProfile.retirement401k || ''}
                    onChange={(e) => setTaxProfile({ ...taxProfile, retirement401k: Number(e.target.value) })}
                    className="w-full pl-8 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="10000"
                  />
                </div>
                <p className="text-white/50 text-xs mt-1">Max: $23,000 for 2025</p>
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">HSA Contribution</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60">$</span>
                  <input
                    type="number"
                    value={taxProfile.hsaContribution || ''}
                    onChange={(e) => setTaxProfile({ ...taxProfile, hsaContribution: Number(e.target.value) })}
                    className="w-full pl-8 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="4150"
                  />
                </div>
                <p className="text-white/50 text-xs mt-1">Max: $4,150 for 2025</p>
              </div>
            </div>

            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">Other Deductions</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60">$</span>
                <input
                  type="number"
                  value={taxProfile.otherDeductions || ''}
                  onChange={(e) => setTaxProfile({ ...taxProfile, otherDeductions: Number(e.target.value) })}
                  className="w-full pl-8 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
              </div>
              <p className="text-white/50 text-xs mt-1">Mortgage interest, student loan interest, etc.</p>
            </div>

            {taxProfile.annualIncome > 0 && (
              <div className="mt-4 p-4 rounded-lg bg-green-500/10 border border-green-500/30">
                <div className="flex items-start gap-2">
                  <TrendingDown className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-white/90 text-sm font-medium mb-1">Tax Savings Potential:</p>
                    <p className="text-white/70 text-sm">
                      Max 401k + HSA could save you ~${Math.round((23000 + 4150) * 0.30)}/year in taxes
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <Button
                onClick={() => setStep('location')}
                variant="secondary"
                className="px-6 py-3 bg-white/5 border-white/20 text-white hover:bg-white/10"
              >
                Back
              </Button>
              <Button
                onClick={handleComplete}
                className="flex-1 gradient-core-accent text-white font-semibold px-6 py-3 rounded-lg flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                Save & Get Recommendations
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </motion.div>
  );
}

