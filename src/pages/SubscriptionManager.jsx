import React from 'react';
import { Helmet } from 'react-helmet';
import { CreditCard } from 'lucide-react';
import { usePremium } from '@/hooks/usePremium';
import LoadingState from '@/components/LoadingState';
import { Button } from '@/components/ui/button';

const SubscriptionManager = () => {
  const { tier, loading } = usePremium();

  const handleNotImplemented = () => {
    alert("Stripe integration is required to manage billing.");
  };

  if (loading) {
    return <LoadingState />;
  }

  return (
    <>
      <Helmet>
        <title>Manage Subscription - God Mode Analyzer</title>
        <meta name="description" content="Manage your subscription and billing details." />
      </Helmet>
      <div className="p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
            <CreditCard className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white">Manage Subscription</h1>
            <p className="text-slate-400">View your current plan and billing history.</p>
          </div>
        </div>
        
        <div className="max-w-md p-8 bg-slate-900 rounded-lg border border-slate-800">
          <h2 className="text-xl font-bold text-white mb-2">Your Current Plan</h2>
          <p className="text-3xl font-bold text-blue-400 capitalize mb-6">{tier}</p>
          
          <Button onClick={handleNotImplemented}>
            Manage Billing in Stripe
          </Button>
           <p className="text-xs text-slate-500 mt-4">
            You will be redirected to our payment partner, Stripe, to manage your subscription.
          </p>
        </div>
      </div>
    </>
  );
};

export default SubscriptionManager;