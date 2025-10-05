// Clean I Ching interpretation endpoint
import type { Context } from "npm:hono";
import { generateInterpretationPrompt } from './interpret-prompt.tsx';

export async function handleInterpretRequest(c: Context) {
  try {
    const { question, presentHexagram, changingLines, transformedHexagram } = await c.req.json();
    
    if (!question || !presentHexagram) {
      return c.json({ error: "Missing question or hexagram data" }, 400);
    }
    
    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) {
      console.log("OPENAI_API_KEY not found in environment");
      return c.json({ error: "OpenAI API key not configured" }, 500);
    }
    
    // Log key info for debugging
    const keyPreview = `${apiKey.substring(0, 7)}...${apiKey.substring(apiKey.length - 4)}`;
    console.log(`Using OpenAI key: ${keyPreview}`);
    
    // Generate formatted prompt using markdown-aware prompt generator
    const prompt = generateInterpretationPrompt(question, presentHexagram, changingLines, transformedHexagram);
    console.log('Generated prompt, calling OpenAI...');
    
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a wise I Ching oracle interpreter who provides thoughtful, personalized guidance based on ancient wisdom. Format your responses using markdown for clarity."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.8,
        max_tokens: 1000
      })
    });
    
    if (!response.ok) {
      const errorData = await response.text();
      
      let parsedError;
      try {
        parsedError = JSON.parse(errorData);
      } catch {
        parsedError = errorData;
      }
      
      console.log('=== OPENAI API ERROR ===');
      console.log(`Status: ${response.status} ${response.statusText}`);
      console.log(`Error Body: ${JSON.stringify(parsedError, null, 2)}`);
      console.log('========================');
      
      let errorMessage = "Failed to generate interpretation";
      if (response.status === 429) {
        errorMessage = "Rate limit exceeded. Please try again in a moment.";
      } else if (response.status === 401) {
        errorMessage = "API authentication failed. Please check your API key.";
      } else if (response.status === 500 || response.status === 502 || response.status === 503) {
        errorMessage = "OpenAI service is temporarily unavailable. Please try again.";
      }
      
      return c.json({ 
        error: errorMessage,
        statusCode: response.status,
        statusText: response.statusText,
        openAIError: parsedError,
        useFallback: true 
      }, 200);
    }
    
    const data = await response.json();
    const interpretation = data.choices[0].message.content;
    
    return c.json({ interpretation });
    
  } catch (error) {
    console.log(`Error generating interpretation: ${error}`);
    return c.json({ error: `Failed to generate interpretation: ${error.message}` }, 500);
  }
}
