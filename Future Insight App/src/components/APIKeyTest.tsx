import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

export function APIKeyTest() {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<'success' | 'failure' | null>(null);
  const [message, setMessage] = useState('');
  const [details, setDetails] = useState<any>(null);

  const testKey = async () => {
    setTesting(true);
    setResult(null);
    setMessage('');
    setDetails(null);

    try {
      // Try a simple I Ching reading to test the key
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ba961b31/interpret`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            question: 'Test question',
            presentHexagram: {
              number: 1,
              name: 'Test',
              chineseName: 'Test',
              meaning: 'Test',
              judgment: 'Test',
              image: 'Test'
            },
            changingLines: [],
            transformedHexagram: null
          }),
          signal: AbortSignal.timeout(10000) // 10 second timeout
        }
      );

      const data = await response.json();
      
      // Capture all details
      const errorDetails = {
        httpStatus: response.status,
        httpStatusText: response.statusText,
        serverResponse: data,
        timestamp: new Date().toISOString()
      };
      
      setDetails(errorDetails);

      if (response.ok && data.interpretation) {
        setResult('success');
        setMessage('✅ OpenAI API key is working!');
      } else if (data.error) {
        setResult('failure');
        setMessage(`❌ Error: ${data.error}`);
      } else {
        setResult('failure');
        setMessage(`❌ HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error: any) {
      setResult('failure');
      setMessage(`❌ Connection error: ${error.message}`);
      setDetails({
        error: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString()
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <Card className="p-6 max-w-md mx-auto mt-8">
      <h3 className="mb-4">Test OpenAI API Key</h3>
      <p className="text-muted-foreground mb-4">
        This will make a test request to verify your OpenAI API key is configured correctly.
      </p>
      
      <Button 
        onClick={testKey} 
        disabled={testing}
        className="w-full mb-4"
      >
        {testing ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Testing...
          </>
        ) : (
          'Test API Key'
        )}
      </Button>

      {result && (
        <div className={`p-4 rounded-lg ${result === 'success' ? 'bg-green-50 dark:bg-green-950/30' : 'bg-red-50 dark:bg-red-950/30'}`}>
          <div className="flex items-start gap-2">
            {result === 'success' ? (
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
            )}
            <div className="flex-1">
              <p className={result === 'success' ? 'text-green-900 dark:text-green-100' : 'text-red-900 dark:text-red-100'}>
                {message}
              </p>
              {details && (
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm underline">
                    Show Full Error Details
                  </summary>
                  <pre className="mt-2 p-3 bg-black/5 dark:bg-white/5 rounded text-xs overflow-auto max-h-64">
                    {JSON.stringify(details, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
