import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Brain } from 'lucide-react';

interface MyersBriggsScreenProps {
  onContinue: (mbtiType: string) => void;
}

const MBTI_TYPES = [
  'INTJ', 'INTP', 'ENTJ', 'ENTP',
  'INFJ', 'INFP', 'ENFJ', 'ENFP',
  'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
  'ISTP', 'ISFP', 'ESTP', 'ESFP'
];

export function MyersBriggsScreen({ onContinue }: MyersBriggsScreenProps) {
  const [selectedType, setSelectedType] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedType) {
      onContinue(selectedType);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20">
      <div className="w-full max-w-2xl">
        <Card className="p-8">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm text-muted-foreground">Step 2 of 3</div>
              <div className="h-2 w-24 bg-muted rounded-full overflow-hidden">
                <div className="h-full w-2/3 bg-indigo-600"></div>
              </div>
            </div>
            <h2 className="mb-2 flex items-center gap-2">
              <Brain className="w-6 h-6" />
              Myers-Briggs Type
            </h2>
            <p className="text-muted-foreground">
              Select your personality type. Don't know yours? Take a{' '}
              <a 
                href="https://www.16personalities.com/free-personality-test" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-indigo-600 hover:underline"
              >
                free test here
              </a>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-4 gap-3">
              {MBTI_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedType === type
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/30'
                      : 'border-border hover:border-indigo-300'
                  }`}
                >
                  <div className={`font-bold ${selectedType === type ? 'text-indigo-600' : ''}`}>
                    {type}
                  </div>
                </button>
              ))}
            </div>

            <Button
              type="submit"
              className="w-full h-12"
              disabled={!selectedType}
            >
              Continue
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
