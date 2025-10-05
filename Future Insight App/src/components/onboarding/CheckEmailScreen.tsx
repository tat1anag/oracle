import React from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { URLDisplay } from '../URLDisplay';
import { Mail, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

interface CheckEmailScreenProps {
  email: string;
  onSkipVerification?: () => void;
}

export function CheckEmailScreen({ email, onSkipVerification }: CheckEmailScreenProps) {
  const [showHelp, setShowHelp] = React.useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20">
      <div className="w-full max-w-md">
        <Card className="p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 mb-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 mx-auto">
            <Mail className="w-10 h-10 text-white" />
          </div>
          
          <h2 className="mb-4">Check Your Email</h2>
          
          <p className="text-muted-foreground mb-6">
            We've sent a confirmation link to:
          </p>
          
          <p className="mb-6 px-4 py-3 bg-muted rounded-lg break-all">
            {email}
          </p>
          
          <p className="text-muted-foreground mb-4">
            Click the link in the email to verify your account and continue creating your soul profile.
          </p>
          
          <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800 mb-4">
            <p className="text-sm text-blue-900 dark:text-blue-100">
              💡 Check your spam folder if you don't see it in a few minutes.
            </p>
          </div>

          {!showHelp && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHelp(true)}
            >
              <AlertCircle className="w-4 h-4 mr-2" />
              Still didn't receive it?
            </Button>
          )}

          {showHelp && (
            <div className="mt-4 space-y-4">
              <URLDisplay />
              
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg text-left">
                <h4 className="flex items-center gap-2 mb-3 text-yellow-900 dark:text-yellow-100">
                  <AlertCircle className="w-4 h-4" />
                  Email Not Arriving?
                </h4>
                
                <ul className="text-sm text-yellow-800 dark:text-yellow-200 space-y-2 mb-4">
                  <li>• Check spam/junk folder</li>
                  <li>• Wait 2-3 minutes for delivery</li>
                  <li>• Verify the email address is correct</li>
                  <li>• <strong>Delete existing user:</strong> Go to Supabase Dashboard → Authentication → Users → find your email → click the trash icon, then sign up again</li>
                  <li>• Try signing up with a different email address</li>
                </ul>
                
                {onSkipVerification && (
                  <div className="pt-4 border-t border-yellow-200 dark:border-yellow-800">
                    <p className="text-xs text-yellow-700 dark:text-yellow-300 mb-3">
                      <strong>⚠️ Fix Required:</strong> Your preview URL is not in Supabase's allowed redirect URLs list.
                    </p>
                    
                    <ol className="text-xs text-yellow-700 dark:text-yellow-300 mb-3 list-decimal list-inside space-y-1">
                      <li>Click the "Copy" button on the blue box above ☝️</li>
                      <li>Open: <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="underline">Supabase Dashboard</a></li>
                      <li>Go to: <strong>Authentication → URL Configuration</strong></li>
                      <li>Under <strong>Redirect URLs</strong>, click "Add URL"</li>
                      <li>Paste your URL and add <code className="bg-yellow-100 dark:bg-yellow-900/40 px-1 rounded">/**</code> at the end</li>
                      <li>Click Save</li>
                      <li>Also update <strong>Site URL</strong> to your preview URL</li>
                      <li>Go to Authentication → Users and delete your test user</li>
                      <li>Come back and sign up again</li>
                    </ol>
                    
                    <Button
                      onClick={onSkipVerification}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      View Full Instructions
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
