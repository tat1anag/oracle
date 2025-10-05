import type { Reading } from './iching';

export async function generateLLMExplanation(
  question: string, 
  reading: Reading,
  skipAI: boolean = false
): Promise<{ interpretation: string; isAIGenerated: boolean; errorMessage?: string }> {
  const { presentHexagram, changingLines, transformedHexagram } = reading;
  
  // Create a rich fallback explanation using traditional I Ching wisdom
  let fallbackParagraphs = [
    `In contemplating your question about "${question}", the I Ching has revealed ${presentHexagram.name} (${presentHexagram.chineseName}). This hexagram suggests that ${presentHexagram.meaning.toLowerCase()}. The wisdom here indicates that your path forward involves understanding the deeper patterns at play in your situation.`,
    `The ancient text says: "${presentHexagram.judgment}"`,
    `The Image: ${presentHexagram.image}`
  ];
  
  if (changingLines.length > 0) {
    const changingLinesText = changingLines.map(lineIndex => 
      `Line ${lineIndex + 1}: "${presentHexagram.lineTexts[lineIndex]}"`
    ).join('\n');
    
    fallbackParagraphs.push(
      `Your reading reveals ${changingLines.length} changing line${changingLines.length > 1 ? 's' : ''}, indicating areas of transformation and movement in your situation:\n\n${changingLinesText}`
    );
  }
  
  if (transformedHexagram) {
    fallbackParagraphs.push(
      `The changing lines transform this hexagram into ${transformedHexagram.name} (${transformedHexagram.chineseName}), which suggests ${transformedHexagram.meaning.toLowerCase()}. This transformation reveals how your present situation is evolving and what energies are emerging in your path forward.`
    );
  }
  
  const fallbackExplanation = fallbackParagraphs.join('\n\n');
  
  // If skipAI is true, return fallback immediately to avoid rate limits
  if (skipAI) {
    return {
      interpretation: fallbackExplanation,
      isAIGenerated: false,
      errorMessage: 'Using traditional interpretation to avoid rate limits'
    };
  }
  
  try {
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
          question,
          presentHexagram: {
            number: presentHexagram.number,
            name: presentHexagram.name,
            chineseName: presentHexagram.chineseName,
            meaning: presentHexagram.meaning,
            judgment: presentHexagram.judgment,
            image: presentHexagram.image
          },
          changingLines: changingLines.map(lineIndex => ({
            position: lineIndex + 1,
            text: presentHexagram.lineTexts[lineIndex]
          })),
          transformedHexagram: transformedHexagram ? {
            number: transformedHexagram.number,
            name: transformedHexagram.name,
            chineseName: transformedHexagram.chineseName,
            meaning: transformedHexagram.meaning
          } : null
        })
      }
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.log('=== FRONTEND: Server Error ===');
      console.log(`Status: ${response.status}`);
      console.log(`Response: ${errorText}`);
      console.log('==============================');
      
      return { 
        interpretation: fallbackExplanation, 
        isAIGenerated: false,
        errorMessage: `Unable to connect to AI service (HTTP ${response.status})`
      };
    }
    
    const data = await response.json();
    
    if (data.error || data.useFallback) {
      console.log('=== FRONTEND: Server returned error ===');
      console.log(`Error: ${data.error}`);
      console.log(`Status Code: ${data.statusCode}`);
      console.log(`OpenAI Error:`, data.openAIError);
      console.log('======================================');
      
      return { 
        interpretation: fallbackExplanation, 
        isAIGenerated: false,
        errorMessage: data.error || 'AI service unavailable'
      };
    }
    
    return { 
      interpretation: data.interpretation || fallbackExplanation, 
      isAIGenerated: true 
    };
    
  } catch (error) {
    console.log(`Using traditional I Ching interpretation (network issue)`);
    return { 
      interpretation: fallbackExplanation, 
      isAIGenerated: false,
      errorMessage: 'Connection error'
    };
  }
}