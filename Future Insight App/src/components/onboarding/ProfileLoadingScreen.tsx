import React from 'react';
import { Card } from '../ui/card';
import { Loader2, Sparkles } from 'lucide-react';

export function ProfileLoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20">
      <div className="w-full max-w-md text-center">
        <Card className="p-12">
          <div className="inline-flex items-center justify-center w-20 h-20 mb-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 mx-auto">
            <Sparkles className="w-10 h-10 text-white animate-pulse" />
          </div>
          
          <h2 className="mb-4">Creating Your Soul Profile</h2>
          <p className="text-muted-foreground mb-8">
            We're weaving together insights from I Ching, Kabbalah, Human Design, 
            Myers-Briggs, and Jungian psychology to create your unique profile...
          </p>
          
          <div className="flex items-center justify-center gap-3 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" />
            <p>This may take a minute</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
