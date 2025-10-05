import React, { useEffect, useState } from 'react';
import { Card } from '../ui/card';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../ui/button';

interface ConfirmingEmailScreenProps {
  onConfirmed: (userId: string) => void;
  onError: (error: string) => void;
}

export function ConfirmingEmailScreen({ onConfirmed, onError }: ConfirmingEmailScreenProps) {
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    verifyEmail();
  }, []);

  const verifyEmail = async () => {
    try {
      // Get the hash from URL (Supabase sends confirmation as #access_token=...)
      const hash = window.location.hash;
      
      if (!hash) {
        throw new Error('No confirmation token found in URL');
      }

      // Parse the hash to get tokens
      const params = new URLSearchParams(hash.substring(1));
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');
      
      if (!accessToken) {
        throw new Error('Invalid confirmation link');
      }

      // Exchange tokens with Supabase to get user info
      const { projectId, publicAnonKey } = await import('../../utils/supabase/info');
      
      const response = await fetch(
        `https://${projectId}.supabase.co/auth/v1/user`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'apikey': publicAnonKey
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to verify email');
      }

      const userData = await response.json();
      
      setStatus('success');
      
      // Wait a moment for the success animation, then continue
      setTimeout(() => {
        onConfirmed(userData.id);
      }, 1500);
      
    } catch (error: any) {
      console.error('Email verification error:', error);
      setStatus('error');
      setErrorMessage(error.message || 'Failed to verify email');
      onError(error.message || 'Failed to verify email');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20">
      <div className="w-full max-w-md">
        <Card className="p-8 text-center">
          {status === 'verifying' && (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 mb-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 mx-auto">
                <Loader2 className="w-10 h-10 text-white animate-spin" />
              </div>
              <h2 className="mb-4">Verifying Your Email</h2>
              <p className="text-muted-foreground">
                Please wait while we confirm your account...
              </p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 mb-6 rounded-full bg-green-100 dark:bg-green-950/30 mx-auto">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="mb-4">Email Confirmed!</h2>
              <p className="text-muted-foreground">
                Your account has been verified. Continuing to profile creation...
              </p>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 mb-6 rounded-full bg-red-100 dark:bg-red-950/30 mx-auto">
                <XCircle className="w-10 h-10 text-red-600" />
              </div>
              <h2 className="mb-4">Verification Failed</h2>
              <p className="text-muted-foreground mb-6">
                {errorMessage}
              </p>
              <Button onClick={() => window.location.href = '/'}>
                Return to Home
              </Button>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
