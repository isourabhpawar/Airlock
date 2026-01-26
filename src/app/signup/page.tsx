'use client';

import { AuthLayout } from '@/components/AuthLayout';
import { Button } from '@/components/ui/Button';
import { signIn } from 'next-auth/react';
import { useState } from 'react';
import Link from 'next/link';
import { Chrome } from 'lucide-react';

export default function SignupPage() {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignup = async () => {
    setLoading(true);
    await signIn('google', { callbackUrl: '/demo' });
  };

  return (
    <AuthLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-2">Create an account</h1>
        <p className="text-muted-foreground text-sm">Start your 14-day free trial. No credit card required.</p>
      </div>

      <div className="space-y-4">
        <Button 
          variant="secondary" 
          className="w-full justify-center relative"
          onClick={handleGoogleSignup}
          disabled={loading}
        >
          {loading ? (
            <span className="w-5 h-5 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin mr-2" />
          ) : (
            <Chrome className="w-5 h-5 mr-2 text-foreground" />
          )}
          {loading ? 'Connecting...' : 'Sign up with Google'}
        </Button>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-card-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">Or sign up with email</span>
          </div>
        </div>
        
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
                <label htmlFor="first_name" className="text-sm font-medium text-foreground/80">First name</label>
                <input 
                  id="first_name" 
                  type="text" 
                  className="w-full rounded-lg bg-background border border-card-border px-4 py-2.5 text-foreground placeholder-muted-foreground focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="last_name" className="text-sm font-medium text-foreground/80">Last name</label>
                <input 
                  id="last_name" 
                  type="text" 
                  className="w-full rounded-lg bg-background border border-card-border px-4 py-2.5 text-foreground placeholder-muted-foreground focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
                />
              </div>
          </div>
          
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-foreground/80">Work email</label>
            <input 
              id="email" 
              type="email" 
              placeholder="name@company.com"
              className="w-full rounded-lg bg-background border border-card-border px-4 py-2.5 text-foreground placeholder-muted-foreground focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
            />
          </div>
           <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium text-foreground/80">Password</label>
            <input 
              id="password" 
              type="password" 
              className="w-full rounded-lg bg-background border border-card-border px-4 py-2.5 text-foreground placeholder-muted-foreground focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
            />
          </div>
          
          <Button variant="primary" className="w-full justify-center" glow size="lg">
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-emerald-500 hover:text-emerald-600">
            Sign in
          </Link>
        </p>

        <p className="mt-8 text-center text-xs text-muted-foreground/60">
          By clicking create account, you agree to our <Link href="#" className="underline hover:text-muted-foreground">Terms of Service</Link> and <Link href="#" className="underline hover:text-muted-foreground">Privacy Policy</Link>.
        </p>
      </div>
    </AuthLayout>
  );
}
