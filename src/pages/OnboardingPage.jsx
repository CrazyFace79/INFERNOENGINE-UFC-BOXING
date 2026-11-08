import React from 'react';
import { Helmet } from 'react-helmet';
import { Rocket } from 'lucide-react';
import { Link } from 'react-router-dom';

const OnboardingPage = () => {
  return (
    <>
      <Helmet>
        <title>Onboarding - God Mode</title>
        <meta name="description" content="Set up your Deadpool Betting Engine experience." />
      </Helmet>
      <div className="p-8 flex flex-col items-center justify-center text-center h-full">
        <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center mb-6">
            <Rocket className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-white">Welcome to God Mode!</h1>
        <p className="text-slate-400 mt-4 max-w-lg">
          This onboarding flow is currently under construction. In the future, this is where you would set up your initial preferences, connect API keys, and configure your bankroll.
        </p>
        <p className="text-slate-500 mt-2 text-sm">
           🚧 This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀
        </p>
        <Link to="/dashboard">
            <button className="mt-8 bg-purple-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-purple-700 transition-colors">
                Go to Dashboard
            </button>
        </Link>
      </div>
    </>
  );
};

export default OnboardingPage;