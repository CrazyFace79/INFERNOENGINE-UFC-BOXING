import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/SupabaseAuthContext'; // Corrected import
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Swords } from 'lucide-react';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth(); // Using the exported useAuth hook
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await signIn(email, password);
        toast({ title: "Welcome back!", description: "You've successfully logged in." });
      } else {
        await signUp(email, password);
        toast({ title: "Account created!", description: "Please check your email to verify your account." });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Join the Mayhem - God Mode Analyzer</title>
      </Helmet>
      <div className="w-full h-screen flex items-center justify-center bg-slate-950 p-4">
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md bg-slate-900 border border-red-500/30 rounded-2xl shadow-lg shadow-red-900/20 p-8 space-y-6"
        >
          <div className="text-center space-y-2">
            <Swords className="mx-auto h-12 w-12 text-red-500" />
            <h1 className="text-3xl font-bold text-white">God Mode Engine</h1>
            <p className="text-slate-400">{isLogin ? "Time to make some chimi-f*cking-changas." : "Join the party, pal."}</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email" className="text-slate-300">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label htmlFor="password" className="text-slate-300">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <Button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold" disabled={loading}>
              {loading ? 'Working on it...' : (isLogin ? 'Log In' : 'Sign Up')}
            </Button>
          </form>
          <div className="text-center">
            <Button variant="link" onClick={() => setIsLogin(!isLogin)} className="text-slate-400 hover:text-red-400">
              {isLogin ? "Don't have an account? Sign up." : "Already have an account? Log in."}
            </Button>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default AuthPage;