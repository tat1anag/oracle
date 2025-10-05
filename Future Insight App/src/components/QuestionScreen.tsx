import React, { useState } from 'react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { URLDisplay } from './URLDisplay';
import { Sparkles, Clock, Settings, LogIn, AlertCircle } from 'lucide-react';
import { APIKeyTest } from './APIKeyTest';

interface QuestionScreenProps {
  onCast: (question: string) => void;
  cooldownSeconds?: number;
  onSignIn?: () => void;
  onSignUp?: () => void;
}

export function QuestionScreen({ onCast, cooldownSeconds = 0, onSignIn, onSignUp }: QuestionScreenProps) {
  const [question, setQuestion] = useState('');
  const [showTest, setShowTest] = useState(false);
  const [showURLHelp, setShowURLHelp] = useState(false);
  
  const handleCast = () => {
    if (question.trim()) {
      onCast(question.trim());
    }
  };
  
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleCast();
    }
  };
  
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20">
      {/* Sign In/Sign Up Buttons - Top Right */}
      {(onSignIn || onSignUp) && (
        <div className="absolute top-6 right-6 flex items-center gap-2">
          {onSignIn && (
            <Button
              onClick={onSignIn}
              variant="ghost"
              className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm"
            >
              <LogIn className="w-4 h-4 mr-2" />
              Sign In
            </Button>
          )}
          {onSignUp && (
            <Button
              onClick={onSignUp}
              className="bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 backdrop-blur-sm"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Sign Up
            </Button>
          )}
        </div>
      )}
      
      <div className="w-full max-w-2xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 mb-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="mb-4">I Ching Oracle</h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Ask a question about your future and receive ancient wisdom through the I Ching hexagrams
          </p>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-border">
          <label htmlFor="question" className="block mb-3">
            Your Question
          </label>
          <Textarea
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="What do I need to know about my path forward?"
            className="min-h-32 mb-6 resize-none"
          />
          
          <Button
            onClick={handleCast}
            disabled={!question.trim()}
            className="w-full h-14"
            size="lg"
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Cast the Oracle
          </Button>
          
          {cooldownSeconds > 0 && (
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <div className="flex items-center justify-center gap-2 text-blue-900 dark:text-blue-100">
                <Clock className="w-4 h-4" />
                <p>
                  AI cooldown: {cooldownSeconds}s. Next reading will use traditional wisdom to prevent rate limits.
                </p>
              </div>
            </div>
          )}
          
          <p className="mt-4 text-center text-muted-foreground">
            Press Ctrl+Enter to cast
          </p>
        </div>
        
        <div className="mt-8 text-center text-muted-foreground">
          <p>The I Ching, or Book of Changes, is an ancient Chinese divination text</p>
          <p>that has been consulted for over 3,000 years</p>
        </div>
        
        <div className="mt-4 text-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowTest(!showTest)}
          >
            <Settings className="w-4 h-4 mr-2" />
            {showTest ? 'Hide' : 'Test API Key'}
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowURLHelp(!showURLHelp)}
            className="text-orange-600 dark:text-orange-400"
          >
            <AlertCircle className="w-4 h-4 mr-2" />
            {showURLHelp ? 'Hide' : 'Email Verification Help'}
          </Button>
        </div>
        
        {showTest && <APIKeyTest />}
        
        {showURLHelp && (
          <div className="mt-6 space-y-4">
            <URLDisplay />
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg text-left">
              <h4 className="mb-3 text-yellow-900 dark:text-yellow-100">
                📧 If Email Verification Isn't Working
              </h4>
              <ol className="text-sm text-yellow-800 dark:text-yellow-200 space-y-2 list-decimal list-inside">
                <li>Copy the URL from the blue box above using the "Copy" button</li>
                <li>Go to <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="underline">Supabase Dashboard</a></li>
                <li>Navigate to <strong>Authentication → URL Configuration</strong></li>
                <li>Under <strong>Redirect URLs</strong>, click "Add URL"</li>
                <li>Paste your URL and add <code className="bg-yellow-100 dark:bg-yellow-900/40 px-1 py-0.5 rounded">/**</code> at the end</li>
                <li>Also update <strong>Site URL</strong> to match your preview URL (without /**)</li>
                <li>Click Save</li>
                <li>Delete any test users (Authentication → Users)</li>
                <li>Try signing up again</li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}