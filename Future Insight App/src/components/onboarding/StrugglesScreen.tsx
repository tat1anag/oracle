import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Plus, X, Heart } from 'lucide-react';

interface StrugglesScreenProps {
  onContinue: (struggles: string[]) => void;
}

export function StrugglesScreen({ onContinue }: StrugglesScreenProps) {
  const [struggles, setStruggles] = useState<string[]>(['']);
  const [customStruggle, setCustomStruggle] = useState('');

  const commonStruggles = [
    'Difficulty making decisions',
    'Fear of failure',
    'Procrastination',
    'Relationship conflicts',
    'Lack of direction',
    'Self-doubt',
    'Perfectionism',
    'Setting boundaries',
    'Work-life balance',
    'Trust issues'
  ];

  const addStruggle = (struggle: string) => {
    if (struggle && !struggles.includes(struggle)) {
      setStruggles([...struggles.filter(s => s), struggle]);
    }
  };

  const removeStruggle = (index: number) => {
    setStruggles(struggles.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validStruggles = struggles.filter(s => s.trim());
    if (validStruggles.length > 0) {
      onContinue(validStruggles);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20">
      <div className="w-full max-w-2xl">
        <Card className="p-8">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm text-muted-foreground">Step 3 of 3</div>
              <div className="h-2 w-24 bg-muted rounded-full overflow-hidden">
                <div className="h-full w-full bg-indigo-600"></div>
              </div>
            </div>
            <h2 className="mb-2 flex items-center gap-2">
              <Heart className="w-6 h-6" />
              Life Patterns & Struggles
            </h2>
            <p className="text-muted-foreground">
              What recurring challenges or patterns do you notice in your life? 
              These insights will help us provide deeper guidance.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block mb-3">Common Struggles (select any that resonate)</label>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {commonStruggles.map((struggle) => {
                  const isSelected = struggles.includes(struggle);
                  return (
                    <button
                      key={struggle}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setStruggles(struggles.filter(s => s !== struggle));
                        } else {
                          addStruggle(struggle);
                        }
                      }}
                      className={`p-3 rounded-lg border text-left transition-all ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/30'
                          : 'border-border hover:border-indigo-300'
                      }`}
                    >
                      <span className={isSelected ? 'text-indigo-600' : ''}>
                        {struggle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="custom" className="block mb-2">Add Your Own (optional)</label>
              <div className="flex gap-2">
                <Input
                  id="custom"
                  type="text"
                  value={customStruggle}
                  onChange={(e) => setCustomStruggle(e.target.value)}
                  placeholder="Describe a recurring pattern or challenge..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (customStruggle.trim()) {
                        addStruggle(customStruggle);
                        setCustomStruggle('');
                      }
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (customStruggle.trim()) {
                      addStruggle(customStruggle);
                      setCustomStruggle('');
                    }
                  }}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {struggles.filter(s => s).length > 0 && (
              <div>
                <label className="block mb-2">Your Selected Struggles</label>
                <div className="space-y-2">
                  {struggles.filter(s => s).map((struggle, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg"
                    >
                      <span>{struggle}</span>
                      <button
                        type="button"
                        onClick={() => removeStruggle(index)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-12"
              disabled={struggles.filter(s => s).length === 0}
            >
              Generate My Profile
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
