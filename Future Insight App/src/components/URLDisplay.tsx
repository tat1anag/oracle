import React from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Copy, ExternalLink, Check } from 'lucide-react';

export function URLDisplay() {
  const [copied, setCopied] = React.useState(false);
  const currentUrl = window.location.origin;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="p-4 bg-blue-50 dark:bg-blue-950/30 border-2 border-blue-200 dark:border-blue-800">
      <div className="flex items-start gap-3">
        <ExternalLink className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
            Your Preview URL
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-xs bg-white dark:bg-gray-800 px-3 py-2 rounded border border-blue-200 dark:border-blue-700 break-all text-blue-900 dark:text-blue-100">
              {currentUrl}
            </code>
            <Button
              onClick={handleCopy}
              size="sm"
              variant={copied ? "default" : "outline"}
              className="shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </>
              )}
            </Button>
          </div>
          <p className="text-xs text-blue-700 dark:text-blue-300 mt-2">
            💡 This is the URL from your browser's address bar. Add it to Supabase Redirect URLs.
          </p>
        </div>
      </div>
    </Card>
  );
}
