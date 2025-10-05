import React from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { HexagramDisplay } from './HexagramDisplay';
import { MarkdownRenderer } from './MarkdownRenderer';
import { ArrowLeft, BookOpen, Sparkles, TrendingUp } from 'lucide-react';
import type { Reading } from '../data/iching';

interface ReadingScreenProps {
  question: string;
  reading: Reading;
  explanation: string;
  isAIGenerated: boolean;
  errorMessage?: string;
  onBack: () => void;
  onStartProfile: () => void;
}

export function ReadingScreen({ question, reading, explanation, isAIGenerated, errorMessage, onBack, onStartProfile }: ReadingScreenProps) {
  const { presentHexagram, changingLines, transformedHexagram } = reading;
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20 p-6">
      <div className="max-w-4xl mx-auto">
        <Button
          onClick={onBack}
          variant="ghost"
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Ask Another Question
        </Button>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-border mb-6">
          <div className="flex items-start gap-3 mb-6 pb-6 border-b border-border">
            <BookOpen className="w-5 h-5 text-muted-foreground mt-1 flex-shrink-0" />
            <div>
              <p className="text-muted-foreground mb-1">Your Question</p>
              <p className="italic">&ldquo;{question}&rdquo;</p>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-8">
            <div className="flex-shrink-0">
              <HexagramDisplay lines={presentHexagram.lines} changingLines={changingLines} size="lg" />
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 mb-2">
                <span className="text-muted-foreground">Hexagram {presentHexagram.number}</span>
              </div>
              <h2 className="mb-2">{presentHexagram.name}</h2>
              <p className="text-muted-foreground mb-4">{presentHexagram.chineseName}</p>
              <p className="text-muted-foreground">{presentHexagram.meaning}</p>
            </div>
          </div>
        </div>
        
        {changingLines.length > 0 && (
          <Card className="p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-orange-600" />
              <h3>Changing Lines</h3>
            </div>
            <p className="text-muted-foreground mb-4">
              Your reading has {changingLines.length} changing line{changingLines.length > 1 ? 's' : ''}, 
              indicating areas of transformation and movement in your situation.
            </p>
            <div className="space-y-3">
              {changingLines.map((lineIndex) => (
                <div key={lineIndex} className="p-4 bg-muted/50 rounded-lg">
                  <p className="mb-2">
                    <span className="text-orange-600">Line {lineIndex + 1}</span> (from the bottom):
                  </p>
                  <p className="text-muted-foreground italic">
                    &ldquo;{presentHexagram.lineTexts[lineIndex]}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}
        
        {transformedHexagram && (
          <Card className="p-6 mb-6 border-2 border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <h3>Transformation</h3>
            </div>
            <p className="text-muted-foreground mb-4">
              The changing lines transform this hexagram into:
            </p>
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
              <div className="flex-shrink-0">
                <HexagramDisplay lines={transformedHexagram.lines} size="md" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <div className="inline-flex items-center gap-2 mb-2">
                  <span className="text-muted-foreground">Hexagram {transformedHexagram.number}</span>
                </div>
                <h3 className="mb-2">{transformedHexagram.name}</h3>
                <p className="text-muted-foreground mb-3">{transformedHexagram.chineseName}</p>
                <p className="text-muted-foreground">{transformedHexagram.meaning}</p>
              </div>
            </div>
          </Card>
        )}
        
        {!isAIGenerated && errorMessage && (
          <Card className="p-4 mb-6 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <p className="text-blue-900 dark:text-blue-100">
              <span className="inline-block mr-2">ℹ️</span>
              AI interpretation unavailable ({errorMessage}). Showing traditional I Ching wisdom from the ancient texts instead.
            </p>
          </Card>
        )}
        
        <Card className="p-8 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-purple-600" />
            <h3>Interpretation</h3>
          </div>
          <MarkdownRenderer content={explanation} />
        </Card>
        
        <Card className="p-6 bg-muted/50">
          <h4 className="mb-3">Understanding Your Reading</h4>
          <p className="text-muted-foreground mb-3">
            The I Ching doesn't predict a fixed future, but rather illuminates the present moment 
            and the natural patterns of change unfolding within it.
          </p>
          <p className="text-muted-foreground">
            Reflect on how the themes and wisdom of this hexagram relate to your question. 
            The most meaningful insights often come from contemplating the reading over time.
          </p>
        </Card>
        
        <Card className="p-8 mt-8 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 border-2 border-indigo-200 dark:border-indigo-800">
          <div className="text-center">
            <h3 className="mb-3">Deepen Your Self-Understanding</h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Understand your past, present, and future through the integration of different lenses — 
              from astrology and eastern spirituality to Myers-Briggs and psychology. Get a comprehensive 
              profile that weaves together I Ching, Kabbalah, Human Design, and Jungian psychology.
            </p>
            <Button 
              size="lg" 
              className="h-12 px-8"
              onClick={onStartProfile}
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Start Now
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}