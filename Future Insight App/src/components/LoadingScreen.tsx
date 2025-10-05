import React from 'react';
import { HexagramDisplay } from './HexagramDisplay';
import { Loader2 } from 'lucide-react';
import type { Hexagram } from '../data/iching';

interface LoadingScreenProps {
  hexagram: Hexagram;
}

export function LoadingScreen({ hexagram }: LoadingScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20">
      <div className="w-full max-w-md text-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-border">
          <div className="mb-6">
            <HexagramDisplay lines={hexagram.lines} size="lg" />
          </div>
          
          <h2 className="mb-2">{hexagram.name}</h2>
          <p className="text-muted-foreground mb-6">{hexagram.chineseName}</p>
          
          <div className="flex items-center justify-center gap-3 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" />
            <p>Consulting the oracle...</p>
          </div>
        </div>
      </div>
    </div>
  );
}