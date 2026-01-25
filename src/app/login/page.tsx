'use client';

import { AuthLayout } from '@/components/AuthLayout';
import { Button } from '@/components/ui/Button';
import { signIn } from 'next-auth/react';
import { useState } from 'react';
import Link from 'next/link';
import { Chrome } from 'lucide-react';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    await signIn('google', { callbackUrl: '/demo' });
  };

  return (
    <AuthLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-2">Welcome Back</h1>
        <p className="text-muted-foreground text-sm">Sign in to your Airlock AI account to continue.</p>
      </div>

      <div className="space-y-4">
        <Button 
          variant="secondary" 
          className="w-full justify-center relative"
          onClick={handleGoogleLogin}
          disabled={loading}
        >
          {loading ? (
            <span className="w-5 h-5 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin mr-2" />
          ) : (
             // Using Chrome icon as proxy for Google G
            <Chrome className="w-5 h-5 mr-2 text-foreground" />
          )}
          {loading ? 'Connecting...' : 'Continue with Google'}
        </Button>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-card-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">Or continue with email</span>
          </div>
        </div>
        
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-foreground/80">Email address</label>
            <input 
              id="email" 
              type="email" 
              placeholder="name@company.com"
              className="w-full rounded-lg bg-background border border-card-border px-4 py-2.5 text-foreground placeholder-muted-foreground focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
            />
          </div>
           <div className="space-y-2">
            <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium text-foreground/80">Password</label>
                <Link href="#" className="text-xs text-emerald-500 hover:text-emerald-600">Forgot password?</Link>
            </div>
            <input 
              id="password" 
              type="password" 
              className="w-full rounded-lg bg-background border border-card-border px-4 py-2.5 text-foreground placeholder-muted-foreground focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
            />
          </div>
          
          <Button variant="primary" className="w-full justify-center" glow size="lg">
            Sign In
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don't have an account?{' '}
          <Link href="/signup" className="font-medium text-emerald-500 hover:text-emerald-600">
            Sign up for free
          </Link>
        </p>

        <p className="mt-8 text-center text-xs text-muted-foreground/60">
          By clicking continue, you agree to our <Link href="#" className="underline hover:text-muted-foreground">Terms of Service</Link> and <Link href="#" className="underline hover:text-muted-foreground">Privacy Policy</Link>.
        </p>
      </div>
    </AuthLayout>
  );
}
