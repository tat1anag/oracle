import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function DebugPanel() {
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const checkHealth = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ba961b31/health`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );
      const data = await response.json();
      setHealth(data);
    } catch (error) {
      setHealth({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="fixed bottom-4 right-4 p-4 max-w-sm z-50">
      <h4 className="mb-2">Server Debug</h4>
      <Button onClick={checkHealth} disabled={loading} size="sm" className="mb-2">
        {loading ? 'Checking...' : 'Check Server'}
      </Button>
      {health && (
        <div className="text-sm">
          <p>Status: {health.status}</p>
          <p>Version: {health.version}</p>
          <p>Has OpenAI Key: {health.hasOpenAIKey ? 'Yes' : 'No'}</p>
          <p>Key Preview: {health.keyPreview}</p>
        </div>
      )}
    </Card>
  );
}
