import React from 'react';

interface HexagramDisplayProps {
  lines: boolean[]; // true = yang (solid), false = yin (broken)
  changingLines?: number[]; // Indices of changing lines (0-5, bottom to top)
  size?: 'sm' | 'md' | 'lg';
}

export function HexagramDisplay({ lines, changingLines = [], size = 'md' }: HexagramDisplayProps) {
  const dimensions = {
    sm: { width: 60, height: 8, gap: 6 },
    md: { width: 100, height: 12, gap: 10 },
    lg: { width: 140, height: 16, gap: 14 }
  };
  
  const { width, height, gap } = dimensions[size];
  
  return (
    <div className="flex flex-col items-center" style={{ gap: `${gap}px` }}>
      {/* Lines are drawn from top to bottom (reverse order in array) */}
      {[...lines].reverse().map((isYang, index) => {
        const actualLineIndex = lines.length - 1 - index;
        const isChanging = changingLines.includes(actualLineIndex);
        
        return (
          <div
            key={index}
            className="flex justify-center gap-2 relative"
            style={{ width: `${width}px`, height: `${height}px` }}
          >
            {isYang ? (
              // Yang line - solid
              <div 
                className={`w-full h-full rounded-sm ${
                  isChanging 
                    ? 'bg-orange-500 dark:bg-orange-400' 
                    : 'bg-foreground'
                }`} 
              />
            ) : (
              // Yin line - broken
              <>
                <div 
                  className={`flex-1 h-full rounded-sm ${
                    isChanging 
                      ? 'bg-orange-500 dark:bg-orange-400' 
                      : 'bg-foreground'
                  }`} 
                />
                <div 
                  className={`flex-1 h-full rounded-sm ${
                    isChanging 
                      ? 'bg-orange-500 dark:bg-orange-400' 
                      : 'bg-foreground'
                  }`} 
                />
              </>
            )}
            {isChanging && (
              <div 
                className="absolute -right-6 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-orange-500 dark:bg-orange-400 animate-pulse"
                title={`Changing line ${actualLineIndex + 1}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}