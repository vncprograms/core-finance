"use client";
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { usePersonalizedBudgeting } from '@/contexts/PersonalizedBudgetingContext';
import { createUserProfile } from '@/lib/personalized-budgeting';
import { MapPin, DollarSign, Users, Heart, Save, ArrowRight } from 'lucide-react';

interface UserProfileSetupProps {
  onComplete?: () => void;
}

export function UserProfileSetup({ onComplete }: UserProfileSetupProps) {
  const { updateUserProfile } = usePersonalizedBudgeting();
  const [currentStep, setCurrentStep] = useState(1);
  const [zipLookupLoading, setZipLookupLoading] = useState(false);
  const [zipLookupError, setZipLookupError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    state: '',
    city: '',
    zipCode: '',
    
    annualIncome: '',
    incomeFrequency: 'annually' as 'weekly' | 'bi-weekly' | 'monthly' | 'annually',
    
    familySize: 1,
    maritalStatus: 'single' as 'single' | 'married' | 'head_of_household',
    
    riskTolerance: 'moderate' as 'conservative' | 'moderate' | 'aggressive',
    emergencyFundMonths: 6,
    savingsGoal: ''
  });


  const zipToLocationMap: Record<string, { state: string; city: string }> = {
    '12345': { state: 'PA', city: 'Pittsburgh' },
    '54321': { state: 'WI', city: 'Green Bay' },
    '11111': { state: 'NY', city: 'New York' },
    '22222': { state: 'VA', city: 'Richmond' },
    '33333': { state: 'FL', city: 'Miami' },
    '44444': { state: 'OH', city: 'Cleveland' },
    '55555': { state: 'MN', city: 'Minneapolis' },
    '66666': { state: 'NE', city: 'Omaha' },
    '77777': { state: 'TX', city: 'Houston' },
    '88888': { state: 'NV', city: 'Las Vegas' },
    '99999': { state: 'AK', city: 'Anchorage' },
    '00000': { state: 'NY', city: 'New York' },
    '10000': { state: 'NY', city: 'New York' },
    '20000': { state: 'DC', city: 'Washington' },
    '30000': { state: 'GA', city: 'Atlanta' },
    
    '90001': { state: 'CA', city: 'Los Angeles' },
    '90002': { state: 'CA', city: 'Los Angeles' },
    '90210': { state: 'CA', city: 'Beverly Hills' },
    '94102': { state: 'CA', city: 'San Francisco' },
    '94103': { state: 'CA', city: 'San Francisco' },
    '95014': { state: 'CA', city: 'Cupertino' },
    '95110': { state: 'CA', city: 'San Jose' },
    
    '10001': { state: 'NY', city: 'New York' },
    '10002': { state: 'NY', city: 'New York' },
    '10003': { state: 'NY', city: 'New York' },
    '10004': { state: 'NY', city: 'New York' },
    '10005': { state: 'NY', city: 'New York' },
    
    '75001': { state: 'TX', city: 'Dallas' },
    '75002': { state: 'TX', city: 'Dallas' },
    '77001': { state: 'TX', city: 'Houston' },
    '77002': { state: 'TX', city: 'Houston' },
    '77003': { state: 'TX', city: 'Houston' },
    
    '32003': { state: 'FL', city: 'Jacksonville' },
    '32004': { state: 'FL', city: 'Jacksonville' },
    '33101': { state: 'FL', city: 'Miami' },
    '33102': { state: 'FL', city: 'Miami' },
    '33109': { state: 'FL', city: 'Miami' },
    
    '60001': { state: 'IL', city: 'Chicago' },
    '60002': { state: 'IL', city: 'Chicago' },
    '60601': { state: 'IL', city: 'Chicago' },
    '60602': { state: 'IL', city: 'Chicago' },
    '60603': { state: 'IL', city: 'Chicago' },
    
    '15001': { state: 'PA', city: 'Pittsburgh' },
    '15003': { state: 'PA', city: 'Pittsburgh' },
    '19001': { state: 'PA', city: 'Philadelphia' },
    '19002': { state: 'PA', city: 'Philadelphia' },
    '19003': { state: 'PA', city: 'Philadelphia' },
    
    '43001': { state: 'OH', city: 'Columbus' },
    '43002': { state: 'OH', city: 'Columbus' },
    '44101': { state: 'OH', city: 'Cleveland' },
    '44102': { state: 'OH', city: 'Cleveland' },
    '44103': { state: 'OH', city: 'Cleveland' },
    
    '48001': { state: 'MI', city: 'Detroit' },
    '48002': { state: 'MI', city: 'Detroit' },
    '48101': { state: 'MI', city: 'Ann Arbor' },
    '48102': { state: 'MI', city: 'Ann Arbor' },
    '48103': { state: 'MI', city: 'Ann Arbor' },
    
    '27006': { state: 'NC', city: 'Charlotte' },
    '27007': { state: 'NC', city: 'Charlotte' },
    '27501': { state: 'NC', city: 'Raleigh' },
    '27502': { state: 'NC', city: 'Raleigh' },
    '27503': { state: 'NC', city: 'Raleigh' },
    
    '30002': { state: 'GA', city: 'Atlanta' },
    '30004': { state: 'GA', city: 'Atlanta' },
    '30301': { state: 'GA', city: 'Atlanta' },
    '30302': { state: 'GA', city: 'Atlanta' },
    '30303': { state: 'GA', city: 'Atlanta' },
    
    '22001': { state: 'VA', city: 'Richmond' },
    '22002': { state: 'VA', city: 'Richmond' },
    '22003': { state: 'VA', city: 'Richmond' },
    '22015': { state: 'VA', city: 'Richmond' },
    '22025': { state: 'VA', city: 'Richmond' },
    
    '20601': { state: 'MD', city: 'Baltimore' },
    '20602': { state: 'MD', city: 'Baltimore' },
    '20701': { state: 'MD', city: 'Baltimore' },
    '20705': { state: 'MD', city: 'Baltimore' },
    '20706': { state: 'MD', city: 'Baltimore' },
    
    '07001': { state: 'NJ', city: 'Newark' },
    '07002': { state: 'NJ', city: 'Newark' },
    '08001': { state: 'NJ', city: 'Camden' },
    '08002': { state: 'NJ', city: 'Camden' },
    '08003': { state: 'NJ', city: 'Camden' },
    
    '06001': { state: 'CT', city: 'Hartford' },
    '06002': { state: 'CT', city: 'Hartford' },
    '06101': { state: 'CT', city: 'Hartford' },
    '06102': { state: 'CT', city: 'Hartford' },
    '06103': { state: 'CT', city: 'Hartford' },
    
    '01001': { state: 'MA', city: 'Boston' },
    '01002': { state: 'MA', city: 'Boston' },
    '02101': { state: 'MA', city: 'Boston' },
    '02102': { state: 'MA', city: 'Boston' },
    '02103': { state: 'MA', city: 'Boston' },
    
    '97001': { state: 'OR', city: 'Portland' },
    '97002': { state: 'OR', city: 'Portland' },
    '97201': { state: 'OR', city: 'Portland' },
    '97202': { state: 'OR', city: 'Portland' },
    '97203': { state: 'OR', city: 'Portland' },
    
    '96701': { state: 'HI', city: 'Honolulu' },
    '96703': { state: 'HI', city: 'Honolulu' },
    '96801': { state: 'HI', city: 'Honolulu' },
    '96802': { state: 'HI', city: 'Honolulu' },
    '96803': { state: 'HI', city: 'Honolulu' },
    
    '55001': { state: 'MN', city: 'Minneapolis' },
    '55002': { state: 'MN', city: 'Minneapolis' },
    '55101': { state: 'MN', city: 'Saint Paul' },
    '55102': { state: 'MN', city: 'Saint Paul' },
    '55103': { state: 'MN', city: 'Saint Paul' },
    
    '05001': { state: 'VT', city: 'Burlington' },
    '05003': { state: 'VT', city: 'Burlington' },
    '05009': { state: 'VT', city: 'Burlington' },
    '05030': { state: 'VT', city: 'Burlington' },
    '05031': { state: 'VT', city: 'Burlington' },
    
    '50001': { state: 'IA', city: 'Des Moines' },
    '50002': { state: 'IA', city: 'Des Moines' },
    '50003': { state: 'IA', city: 'Des Moines' },
    '50006': { state: 'IA', city: 'Des Moines' },
    '50007': { state: 'IA', city: 'Des Moines' },
    
    '53001': { state: 'WI', city: 'Milwaukee' },
    '53002': { state: 'WI', city: 'Milwaukee' },
    '53201': { state: 'WI', city: 'Milwaukee' },
    '53202': { state: 'WI', city: 'Milwaukee' },
    '53203': { state: 'WI', city: 'Milwaukee' },
    
    '71601': { state: 'AR', city: 'Little Rock' },
    '71602': { state: 'AR', city: 'Little Rock' },
    '71603': { state: 'AR', city: 'Little Rock' },
    '71630': { state: 'AR', city: 'Little Rock' },
    '71631': { state: 'AR', city: 'Little Rock' },
    
    '83201': { state: 'ID', city: 'Boise' },
    '83202': { state: 'ID', city: 'Boise' },
    '83204': { state: 'ID', city: 'Boise' },
    '83209': { state: 'ID', city: 'Boise' },
    '83211': { state: 'ID', city: 'Boise' },
    
    '84001': { state: 'UT', city: 'Salt Lake City' },
    '84003': { state: 'UT', city: 'Salt Lake City' },
    '84004': { state: 'UT', city: 'Salt Lake City' },
    '84005': { state: 'UT', city: 'Salt Lake City' },
    '84006': { state: 'UT', city: 'Salt Lake City' },
    
    '80001': { state: 'CO', city: 'Denver' },
    '80002': { state: 'CO', city: 'Denver' },
    '80003': { state: 'CO', city: 'Denver' },
    '80004': { state: 'CO', city: 'Denver' },
    '80005': { state: 'CO', city: 'Denver' },
    
    '85001': { state: 'AZ', city: 'Phoenix' },
    '85002': { state: 'AZ', city: 'Phoenix' },
    '85003': { state: 'AZ', city: 'Phoenix' },
    '85004': { state: 'AZ', city: 'Phoenix' },
    '85005': { state: 'AZ', city: 'Phoenix' },
    
    '87001': { state: 'NM', city: 'Albuquerque' },
    '87002': { state: 'NM', city: 'Albuquerque' },
    '87004': { state: 'NM', city: 'Albuquerque' },
    '87005': { state: 'NM', city: 'Albuquerque' },
    '87006': { state: 'NM', city: 'Albuquerque' },
    
    '73001': { state: 'OK', city: 'Oklahoma City' },
    '73002': { state: 'OK', city: 'Oklahoma City' },
    '73003': { state: 'OK', city: 'Oklahoma City' },
    '73004': { state: 'OK', city: 'Oklahoma City' },
    '73005': { state: 'OK', city: 'Oklahoma City' },
    
    '66002': { state: 'KS', city: 'Kansas City' },
    '66006': { state: 'KS', city: 'Kansas City' },
    '66007': { state: 'KS', city: 'Kansas City' },
    '66008': { state: 'KS', city: 'Kansas City' },
    '66012': { state: 'KS', city: 'Kansas City' },
    
    '68001': { state: 'NE', city: 'Omaha' },
    '68002': { state: 'NE', city: 'Omaha' },
    '68003': { state: 'NE', city: 'Omaha' },
    '68004': { state: 'NE', city: 'Omaha' },
    '68005': { state: 'NE', city: 'Omaha' },
    
    '58001': { state: 'ND', city: 'Fargo' },
    '58002': { state: 'ND', city: 'Fargo' },
    '58004': { state: 'ND', city: 'Fargo' },
    '58005': { state: 'ND', city: 'Fargo' },
    '58006': { state: 'ND', city: 'Fargo' },
    
    '57001': { state: 'SD', city: 'Sioux Falls' },
    '57002': { state: 'SD', city: 'Sioux Falls' },
    '57003': { state: 'SD', city: 'Sioux Falls' },
    '57004': { state: 'SD', city: 'Sioux Falls' },
    '57005': { state: 'SD', city: 'Sioux Falls' },
    
    '59001': { state: 'MT', city: 'Billings' },
    '59002': { state: 'MT', city: 'Billings' },
    '59003': { state: 'MT', city: 'Billings' },
    '59006': { state: 'MT', city: 'Billings' },
    '59007': { state: 'MT', city: 'Billings' },
    
    '82001': { state: 'WY', city: 'Cheyenne' },
    '82002': { state: 'WY', city: 'Cheyenne' },
    '82003': { state: 'WY', city: 'Cheyenne' },
    '82005': { state: 'WY', city: 'Cheyenne' },
    '82006': { state: 'WY', city: 'Cheyenne' },
    
    '37010': { state: 'TN', city: 'Nashville' },
    '37011': { state: 'TN', city: 'Nashville' },
    '37012': { state: 'TN', city: 'Nashville' },
    '37013': { state: 'TN', city: 'Nashville' },
    '37014': { state: 'TN', city: 'Nashville' },
    
    '03031': { state: 'NH', city: 'Manchester' },
    '03032': { state: 'NH', city: 'Manchester' },
    '03033': { state: 'NH', city: 'Manchester' },
    '03034': { state: 'NH', city: 'Manchester' },
    '03036': { state: 'NH', city: 'Manchester' },
    
    '99501': { state: 'AK', city: 'Anchorage' },
    '99502': { state: 'AK', city: 'Anchorage' },
    '99503': { state: 'AK', city: 'Anchorage' },
    '99504': { state: 'AK', city: 'Anchorage' },
    '99505': { state: 'AK', city: 'Anchorage' },
    
    '98001': { state: 'WA', city: 'Seattle' },
    '98002': { state: 'WA', city: 'Seattle' },
    '98003': { state: 'WA', city: 'Seattle' },
    '98004': { state: 'WA', city: 'Seattle' },
    '98005': { state: 'WA', city: 'Seattle' },
    
    '89001': { state: 'NV', city: 'Las Vegas' },
    '89002': { state: 'NV', city: 'Las Vegas' },
    '89005': { state: 'NV', city: 'Las Vegas' },
    '89007': { state: 'NV', city: 'Las Vegas' },
    '89008': { state: 'NV', city: 'Las Vegas' },
    
    '24701': { state: 'WV', city: 'Charleston' },
    '24712': { state: 'WV', city: 'Charleston' },
    '24714': { state: 'WV', city: 'Charleston' },
    '24715': { state: 'WV', city: 'Charleston' },
    '24716': { state: 'WV', city: 'Charleston' },
    
    '19701': { state: 'DE', city: 'Wilmington' },
    '19702': { state: 'DE', city: 'Wilmington' },
    '19703': { state: 'DE', city: 'Wilmington' },
    '19706': { state: 'DE', city: 'Wilmington' },
    '19707': { state: 'DE', city: 'Wilmington' },
    
    '02801': { state: 'RI', city: 'Providence' },
    '02802': { state: 'RI', city: 'Providence' },
    '02804': { state: 'RI', city: 'Providence' },
    '02806': { state: 'RI', city: 'Providence' },
    '02807': { state: 'RI', city: 'Providence' },
    
    '04001': { state: 'ME', city: 'Portland' },
    '04002': { state: 'ME', city: 'Portland' },
    '04003': { state: 'ME', city: 'Portland' },
    '04004': { state: 'ME', city: 'Portland' },
    '04005': { state: 'ME', city: 'Portland' },
    
    '35004': { state: 'AL', city: 'Birmingham' },
    '35006': { state: 'AL', city: 'Birmingham' },
    '35007': { state: 'AL', city: 'Birmingham' },
    '35010': { state: 'AL', city: 'Birmingham' },
    '35011': { state: 'AL', city: 'Birmingham' },
    
    '40003': { state: 'KY', city: 'Louisville' },
    '40004': { state: 'KY', city: 'Louisville' },
    '40006': { state: 'KY', city: 'Louisville' },
    '40007': { state: 'KY', city: 'Louisville' },
    '40008': { state: 'KY', city: 'Louisville' },
    
    '70001': { state: 'LA', city: 'New Orleans' },
    '70002': { state: 'LA', city: 'New Orleans' },
    '70003': { state: 'LA', city: 'New Orleans' },
    '70005': { state: 'LA', city: 'New Orleans' },
    '70006': { state: 'LA', city: 'New Orleans' },
    
    '38601': { state: 'MS', city: 'Jackson' },
    '38603': { state: 'MS', city: 'Jackson' },
    '38606': { state: 'MS', city: 'Jackson' },
    '38609': { state: 'MS', city: 'Jackson' },
    '38610': { state: 'MS', city: 'Jackson' },
    
    '02351': { state: 'MA', city: 'Brockton' },
    '06901': { state: 'CT', city: 'Stamford' }
  };


  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleZipCodeChange = async (value: string) => {
    setFormData(prev => ({ ...prev, zipCode: value }));
    setZipLookupError(null);
    
    if (value.length === 5 && /^\d{5}$/.test(value)) {
      setZipLookupLoading(true);
      
      const location = zipToLocationMap[value];
      if (location) {
        setFormData(prev => ({
          ...prev,
          state: location.state,
          city: location.city
        }));
        setZipLookupError(null);
        setZipLookupLoading(false);
        return;
      }
      
      try {
        const response = await fetch(`https://api.zippopotam.us/us/${value}`);
        if (response.ok) {
          const data = await response.json();
          if (data.places && data.places.length > 0) {
            const place = data.places[0];
            setFormData(prev => ({
              ...prev,
              state: data.state,
              city: place['place name']
            }));
            setZipLookupError(null);
          } else if (data['post code']) {
            setFormData(prev => ({
              ...prev,
              state: data.state || data['state abbreviation'],
              city: data['place name'] || 'Unknown'
            }));
            setZipLookupError(null);
          } else {
            setZipLookupError('ZIP code not found. Please enter manually.');
          }
        } else {
          setZipLookupError('ZIP code not found. Please enter manually.');
        }
      } catch {
        setZipLookupError('Unable to verify ZIP code. Please enter manually.');
      } finally {
        setZipLookupLoading(false);
      }
    } else if (value.length > 0) {
      setZipLookupError('Please enter a valid 5-digit ZIP code.');
    }
  };


  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    const annualIncome = parseFloat(formData.annualIncome);
    if (isNaN(annualIncome)) return;

    const userProfile = createUserProfile(
      'user-' + Date.now(),
      {
        state: formData.state,
        city: formData.city,
        zipCode: formData.zipCode
      },
      annualIncome,
      formData.familySize,
      formData.maritalStatus
    );

    userProfile.preferences = {
      riskTolerance: formData.riskTolerance,
      savingsGoal: parseFloat(formData.savingsGoal) || annualIncome * 0.2,
      emergencyFundMonths: formData.emergencyFundMonths
    };

    updateUserProfile(userProfile);
    
    onComplete?.();
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.state && formData.city && formData.zipCode;
      case 2:
        return formData.annualIncome && !isNaN(parseFloat(formData.annualIncome)) && parseFloat(formData.annualIncome) > 0;
      case 3:
        return formData.familySize > 0;
      case 4:
        return true;
      default:
        return false;
    }
  };

  const steps = [
    { number: 1, title: 'Location', icon: MapPin },
    { number: 2, title: 'Income', icon: DollarSign },
    { number: 3, title: 'Family', icon: Users },
    { number: 4, title: 'Preferences', icon: Heart }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative">
      {}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-500/10 via-transparent to-transparent"></div>
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>
      
      <div className="mx-auto max-w-6xl relative z-10 px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-7xl font-bold text-white mb-8 bg-gradient-to-r from-blue-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
            Personalize Your Core Experience
          </h1>
          <p className="text-white text-2xl max-w-4xl mx-auto leading-relaxed">
            Help us create a customized budget based on your location, income, and financial goals. 
            Our AI will analyze your specific situation to provide personalized recommendations.
          </p>
        </motion.div>

        {}
        <div className="flex justify-center mb-16">
          <div className="flex items-center space-x-12">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.number;
              const isCompleted = currentStep > step.number;
              
              return (
                <div key={step.number} className="flex items-center">
                  <div className={`
                    w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl
                    ${isActive ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white scale-110 ring-4 ring-blue-500/30' : 
                      isCompleted ? 'bg-gradient-to-r from-green-500 to-green-600 text-white ring-2 ring-green-500/30' : 
                      'bg-gray-700/50 text-gray-400 border-2 border-gray-600/30'}
                  `}>
                    {isCompleted ? (
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <Icon className="w-8 h-8" />
                    )}
                  </div>
                  <div className="ml-6 text-left">
                    <p className={`text-lg font-bold ${isActive ? 'text-blue-400' : isCompleted ? 'text-green-400' : 'text-gray-300'}`}>
                      Step {step.number}
                    </p>
                    <p className={`text-base ${isActive ? 'text-white font-semibold' : isCompleted ? 'text-green-300' : 'text-gray-300'}`}>
                      {step.title}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-16 h-2 mx-8 rounded-full ${isCompleted ? 'bg-gradient-to-r from-green-500 to-green-600' : 'bg-gray-700/50'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <Card className="neon-glass p-12 border border-blue-500/20 shadow-2xl backdrop-blur-xl">
          <CardContent className="!p-0">
            {}
            {currentStep === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8"
              >
                <div className="text-center mb-12">
                  <div className="w-20 h-20 bg-gradient-to-r from-blue-500/20 to-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                    <MapPin className="w-10 h-10 text-blue-400" />
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-4">Where do you live?</h2>
                  <p className="text-white/80 text-lg max-w-2xl mx-auto">Enter your ZIP code and we&apos;ll automatically detect your city and state</p>
                </div>

                <div className="max-w-lg mx-auto space-y-8">
                  {}
                  <div className="space-y-4">
                    <label className="block text-xl font-bold text-white text-center">ZIP Code</label>
                    <div className="relative">
                      <Input
                        type="text"
                        value={formData.zipCode}
                        onChange={(e) => {
                          const zipCode = e.target.value.replace(/\D/g, '').slice(0, 5);
                          handleZipCodeChange(zipCode);
                        }}
                        placeholder="Enter your 5-digit ZIP code"
                        className="w-full h-16 text-2xl px-6 bg-gray-800/70 border-2 border-blue-500/40 rounded-xl focus:border-blue-500/80 focus:ring-4 focus:ring-blue-500/30 text-white placeholder-gray-400 text-center font-semibold"
                      />
                      {zipLookupLoading && (
                        <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                          <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      )}
                    </div>
                    <p className="text-blue-300/80 text-sm text-center">We&apos;ll automatically detect your city and state</p>
                  </div>

                  {}
                  {formData.zipCode.length === 5 && !zipLookupLoading && !zipLookupError && formData.city && formData.state && (
                    <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-2 border-green-500/30 rounded-xl p-6">
                      <div className="flex items-center justify-center gap-3 mb-3">
                        <MapPin className="w-6 h-6 text-green-400" />
                        <span className="text-green-400 font-bold text-lg">Location Detected</span>
                      </div>
                      <div className="text-center">
                        <p className="text-white text-xl font-semibold">{formData.city}, {formData.state}</p>
                        <p className="text-green-300/80 text-sm">ZIP Code: {formData.zipCode}</p>
                      </div>
                    </div>
                  )}

                  {}
                  {zipLookupError && (
                    <div className="bg-gradient-to-r from-red-500/10 to-rose-500/10 border-2 border-red-500/30 rounded-xl p-6">
                      <div className="flex items-center justify-center gap-3 mb-3">
                        <div className="w-6 h-6 text-red-400 text-xl">⚠️</div>
                        <span className="text-red-400 font-bold text-lg">ZIP Code Not Found</span>
                      </div>
                      <p className="text-red-300/80 text-center mb-4">{zipLookupError}</p>
                      
                      {}
                      <div className="space-y-4 pt-4 border-t border-red-500/20">
                        <p className="text-white/70 text-sm text-center">Please enter your location manually:</p>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-white">State</label>
                            <Input
                              type="text"
                              value={formData.state}
                              onChange={(e) => handleInputChange('state', e.target.value.toUpperCase())}
                              placeholder="CA"
                              className="w-full h-12 px-4 bg-gray-800/70 border border-blue-500/40 rounded-lg focus:border-blue-500/80 text-white placeholder-gray-400 text-center font-semibold"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-white">City</label>
                            <Input
                              type="text"
                              value={formData.city}
                              onChange={(e) => handleInputChange('city', e.target.value)}
                              placeholder="San Francisco"
                              className="w-full h-12 px-4 bg-gray-800/70 border border-blue-500/40 rounded-lg focus:border-blue-500/80 text-white placeholder-gray-400 text-center font-semibold"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {}
            {currentStep === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="text-center mb-8">
                  <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <DollarSign className="w-10 h-10 text-green-400" />
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-3">What&apos;s your income?</h2>
                  <p className="text-white/70 text-lg">We&apos;ll use this to calculate personalized budget recommendations</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Annual Income</label>
                    <Input
                      type="number"
                      value={formData.annualIncome}
                      onChange={(e) => handleInputChange('annualIncome', e.target.value)}
                      placeholder="75000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Income Frequency</label>
                    <Select
                      value={formData.incomeFrequency}
                      onChange={(value) => handleInputChange('incomeFrequency', value)}
                      options={[
                        { value: 'annually', label: 'Annually' },
                        { value: 'monthly', label: 'Monthly' },
                        { value: 'bi-weekly', label: 'Bi-weekly' },
                        { value: 'weekly', label: 'Weekly' }
                      ]}
                      placeholder="Select Frequency"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {}
            {currentStep === 3 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="text-center mb-8">
                  <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Users className="w-10 h-10 text-blue-400" />
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-3">Tell us about your family</h2>
                  <p className="text-white/70 text-lg">Family size affects your budget recommendations</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Family Size</label>
                    <Input
                      type="number"
                      min="1"
                      value={formData.familySize}
                      onChange={(e) => handleInputChange('familySize', parseInt(e.target.value) || 1)}
                      placeholder="1"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Marital Status</label>
                    <Select
                      value={formData.maritalStatus}
                      onChange={(value) => handleInputChange('maritalStatus', value)}
                      options={[
                        { value: 'single', label: 'Single' },
                        { value: 'married', label: 'Married' },
                        { value: 'head_of_household', label: 'Head of Household' }
                      ]}
                      placeholder="Select Status"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {}
            {currentStep === 4 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="text-center mb-8">
                  <div className="w-20 h-20 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Heart className="w-10 h-10 text-purple-400" />
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-3">Your financial preferences</h2>
                  <p className="text-white/70 text-lg">Help us tailor your budget to your goals</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Risk Tolerance</label>
                    <Select
                      value={formData.riskTolerance}
                      onChange={(value) => handleInputChange('riskTolerance', value)}
                      options={[
                        { value: 'conservative', label: 'Conservative' },
                        { value: 'moderate', label: 'Moderate' },
                        { value: 'aggressive', label: 'Aggressive' }
                      ]}
                      placeholder="Select Risk Tolerance"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Emergency Fund (months)</label>
                    <Input
                      type="number"
                      min="3"
                      max="12"
                      value={formData.emergencyFundMonths}
                      onChange={(e) => handleInputChange('emergencyFundMonths', parseInt(e.target.value) || 0)}
                      placeholder="6"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-white mb-2">Annual Savings Goal (optional)</label>
                    <Input
                      type="number"
                      value={formData.savingsGoal}
                      onChange={(e) => handleInputChange('savingsGoal', e.target.value)}
                      placeholder="15000"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {}
            <div className="flex justify-between mt-12 pt-8 border-t border-gray-700/50">
              <Button
                onClick={handlePrevious}
                disabled={currentStep === 1}
                variant="secondary"
                className="bg-gray-600/50 hover:bg-gray-700/50 text-white border border-gray-500/30 hover:border-gray-400/50 px-8 py-4 text-lg font-semibold"
              >
                Previous
              </Button>
              
              {currentStep < 4 ? (
                <Button
                  onClick={handleNext}
                  disabled={!isStepValid()}
                  className="gradient-core-accent text-white px-12 py-4 text-lg font-bold shadow-2xl hover:shadow-3xl transition-all duration-200 hover:scale-105"
                >
                  Next
                  <ArrowRight className="w-5 h-5 ml-3" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={!isStepValid()}
                  className="gradient-core-accent text-white px-12 py-4 text-lg font-bold shadow-2xl hover:shadow-3xl transition-all duration-200 hover:scale-105"
                >
                  <Save className="w-5 h-5 mr-3" />
                  Complete Setup
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
