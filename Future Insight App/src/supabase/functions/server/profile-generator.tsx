import { getHumanDesignChart } from './human-design-api.tsx';

export async function generateComprehensiveProfile(userData: any) {
  const apiKey = Deno.env.get("OPENAI_API_KEY");
  
  if (!apiKey) {
    console.log("OPENAI_API_KEY not found in environment for profile generation");
    throw new Error("OpenAI API key not configured");
  }
  
  // Validate userData has all required fields
  if (!userData.struggles || !Array.isArray(userData.struggles)) {
    console.log("Warning: userData.struggles is missing or invalid, using empty array");
    userData.struggles = [];
  }
  
  // Log key info for debugging (first/last 4 chars only)
  const keyPreview = `${apiKey.substring(0, 7)}...${apiKey.substring(apiKey.length - 4)}`;
  console.log(`Using OpenAI key for profile: ${keyPreview}`);
  console.log(`User data being processed:`, JSON.stringify(userData, null, 2));
  
  // Get real Human Design data from API
  console.log(`Fetching Human Design chart for ${userData.birthDate} ${userData.birthTime} at ${userData.birthLocation}`);
  const humanDesignData = await getHumanDesignChart(
    userData.birthDate,
    userData.birthTime,
    userData.birthLocation
  );
  console.log(`Human Design data retrieved: ${JSON.stringify(humanDesignData)}`);
  
  const prompt = `You are a master integrator of spiritual and psychological systems. Create a comprehensive soul profile using "you" language throughout (second person, not third person).

USER DATA:
- Name: ${userData.name}
- Birth Date: ${userData.birthDate}
- Birth Time: ${userData.birthTime}
- Birth Location: ${userData.birthLocation}
- Myers-Briggs Type: ${userData.mbtiType}
- Life Struggles: ${userData.struggles.join(', ')}

CRITICAL INSTRUCTIONS:
- Use "you/your" language throughout, never "they/their" or the person's name
- For Kabbalah, use ONLY the traditional 10 Reshimot (Sefirot-based informational genes), NOT translations of their struggles
- Kabbalah's core principle: ALL distortion is "reception for oneself" (egoistic desire). ALL correction is "reception in order to bestow" (altruistic intention). Frame EVERY reshima through this lens.
- The synthesis must TRULY INTEGRATE - find the actual patterns, connections, and recurring themes across ALL systems

TASK:
Create a detailed JSON profile that integrates the following systems:

1. MYERS-BRIGGS: Deep analysis of their ${userData.mbtiType} type, focusing on shadow aspects and growth opportunities. Use "you" language.

2. KABBALAH - RESHIMOT: This is THE MOST IMPORTANT SECTION. Identify 5-7 Reshimot (informational genes from the Sefirot) that map to their ACTUAL life story.
   
   CRITICAL FRAMEWORK (kabbalah.info):
   - Core principle: transforming "reception for oneself" → "reception in order to bestow"
   - Some Reshimot awaken through DISTORTION FIRST (pain, collapse, craving, failure)
   - Some Reshimot awaken through JOY FIRST (attraction, curiosity, flow, natural gifts)
   - Together they form the soul's curriculum
   
   The 10 Sefirot and their expressions:
   - Keter (Crown/Will) - Receiving pleasure for self → Receiving in order to bestow pleasure to others
   - Hochma (Wisdom/Light) - Passive reception of wisdom for ego → Active reception to share and illuminate
   - Bina (Understanding/Vessel) - Using understanding to protect self → Using understanding to nurture others
   - Hesed (Mercy/Expansion) - Giving to receive validation → Giving purely to fulfill another's needs
   - Gevurah (Judgment/Restriction) - Restricting others to protect ego → Restricting self to make space for others
   - Tiferet (Beauty/Harmony) - Seeking harmony for personal satisfaction → Creating harmony to benefit all
   - Netzach (Victory/Endurance) - Persisting for personal achievement → Enduring challenges to serve greater purpose
   - Hod (Splendor/Surrender) - Surrendering when defeated → Surrendering ego to connect authentically
   - Yesod (Foundation/Connection) - Connecting to extract from others → Connecting to give and build genuine bonds
   - Malchut (Kingdom/Manifestation) - Manifesting for self-interest → Manifesting to reveal light through actions

   YOUR TASK:
   A) Identify DISTORTION-FIRST Reshimot (3-5): Map their specific struggles to Sefirot. For each:
      - Name the Sefira and life domain (e.g., "Hesed - Recognition & Honor")
      - Distorted: SPECIFIC life events/patterns showing "reception for self" (use their actual struggles as evidence - unemployment, shame, collapse, etc.)
      - Corrected/In Process: How this is transforming or has transformed into "reception to bestow" (what they're building now, or still working on)
      - Status: "Corrected" or "In Process"
   
   B) Identify JOY-FIRST Reshimot (1-2): Natural gifts already expressing correctly. For each:
      - Name the Sefira (e.g., "Hochma - Knowledge & Truth")
      - Joyful awakening: What they're naturally drawn to (curiosity, synthesis, teaching)
      - Corrected expression: How this gift already serves others
      - Role: This is their "guiding star" showing what alignment feels like
   
   C) Synthesis: Explain how distortion-first reshimot are their "training grounds" (pressurized growth through breakdown) while joy-first reshimot remind them of their natural state. Together they build the vessel for their calling.
   
   BE SPECIFIC. Use their actual struggles verbatim. Map real life events to Sefirot. Show the progression from pain to correction.

3. I CHING: Determine primary and secondary life hexagrams based on birth date. Explain what these reveal about their life path. Use "you" language.

4. HUMAN DESIGN: Based on the ACTUAL Human Design chart calculated from their birth data:
   Type: ${humanDesignData.type}
   Strategy: ${humanDesignData.strategy}
   Authority: ${humanDesignData.authority}
   Profile: ${humanDesignData.profile}
   Definition: ${humanDesignData.definition}
   Incarnation Cross: ${humanDesignData.incarnationCross}
   Not-Self Theme: ${humanDesignData.notSelfTheme}
   Signature: ${humanDesignData.signature}
   
   Defined Centers: ${Object.entries(humanDesignData.centers).filter(([k, v]: [string, any]) => v.defined).map(([k]) => k).join(', ')}
   Undefined Centers: ${Object.entries(humanDesignData.centers).filter(([k, v]: [string, any]) => !v.defined).map(([k]) => k).join(', ')}
   
   Active Channels: ${humanDesignData.channels?.length || 0} channels
   Active Gates: ${humanDesignData.gates?.length || 0} gates total
   
   Variables:
   - Determination: ${humanDesignData.variables?.determination || 'Unknown'}
   - Cognition: ${humanDesignData.variables?.cognition || 'Unknown'}
   - Environment: ${humanDesignData.variables?.environment || 'Unknown'}
   - Perspective: ${humanDesignData.variables?.perspective || 'Unknown'}
   
   Provide deep analysis of what THIS SPECIFIC Human Design configuration means for them. Address:
   - How their defined/undefined centers create their experience
   - What their authority means for decision-making
   - How their profile plays out in relationships and life
   - How their not-self theme manifests in their struggles
   - How to achieve their signature (life purpose indicator)
   Use "you" language throughout.

5. HILLMAN'S SEED/CALLING: Using James Hillman's "acorn theory," identify their soul's core calling. How do their struggles relate to this calling being blocked? Use "you" language.

6. INTEGRATED SYNTHESIS: This is THE MOST IMPORTANT SECTION. Do NOT just summarize each system. Instead:
   - IDENTIFY the recurring themes that appear across MULTIPLE systems
   - NOTICE where different systems point to the SAME core pattern using different language
   - WEAVE together these insights to reveal the deeper truth
   - Show how Myers-Briggs preferences CREATE the Kabbalistic distortions which MANIFEST as I Ching patterns which ARE EXPRESSED through Human Design which REPRESENT the Hillman seed trying to emerge
   - Make it clear this is ONE pattern viewed through 5 lenses, not 5 separate insights
   - 3-4 paragraphs that feel cohesive and revelatory
   - Use "you" language throughout

7. PRACTICAL GUIDANCE: Now provide SPECIFIC, ACTIONABLE advice based on everything you know about them. Structure as follows:

   A) RIGHT NOW (Immediate Next Steps):
      - 2-3 concrete actions they can take this week
      - Based on their current life stage, struggles, and where they are in correction
      
   B) WORKING WITH YOUR DESIGN:
      - How to use their specific Strategy (${humanDesignData.strategy})
      - How to trust their Authority (${humanDesignData.authority})
      - What their Profile (${humanDesignData.profile}) means in practice
      
   C) RELATIONSHIPS & CONNECTION:
      - How they connect best (based on HD split definition, profile line, reshimot)
      - Red flags to watch for (based on not-self theme, distorted reshimot)
      - What they're learning through intimacy
      
   D) PURPOSE & WORK:
      - Where their energy flows naturally (joy-first reshimot, MBTI strengths)
      - Traps to avoid (distortion-first patterns)
      - How to know they're on path (HD signature: ${humanDesignData.signature})
      
   E) DAILY PRACTICE:
      - 2-3 specific practices for their type and authority
      - How to work with their open centers
      - Grounding/centering techniques for their specific design
      
   F) WATCH OUT FOR:
      - Their specific not-self theme: ${humanDesignData.notSelfTheme}
      - When distorted reshimot are active (triggers/patterns)
      - How to catch themselves and return to center
   
   Make each section 2-4 sentences. Be SPECIFIC to THEIR chart, not generic advice.

Return ONLY valid JSON in this exact format:
{
  "myersBriggs": {
    "type": "${userData.mbtiType}",
    "analysis": "..."
  },
  "kabbalah": {
    "distortionFirst": [
      {
        "sefira": "Gevurah",
        "domain": "Recognition & Honor",
        "distorted": "Specific life events showing reception for self...",
        "corrected": "How this is transforming...",
        "status": "In Process" or "Corrected"
      }
    ],
    "joyFirst": [
      {
        "sefira": "Hochma",
        "domain": "Knowledge & Truth",
        "joyfulAwakening": "What they're naturally drawn to...",
        "correctedExpression": "How this gift serves others...",
        "role": "This is their guiding star..."
      }
    ],
    "synthesis": "How distortion-first and joy-first reshimot together form their curriculum..."
  },
  "iChing": {
    "primaryHexagram": 1,
    "secondaryHexagram": 2,
    "analysis": "..."
  },
  "humanDesign": {
    "type": "...",
    "strategy": "...",
    "authority": "...",
    "profile": "...",
    "analysis": "..."
  },
  "hillmanSeed": {
    "corePattern": "...",
    "analysis": "..."
  },
  "synthesis": "...",
  "guidance": {
    "rightNow": ["action 1", "action 2", "action 3"],
    "workingWithDesign": {
      "strategy": "...",
      "authority": "...",
      "profile": "..."
    },
    "relationships": {
      "howYouConnect": "...",
      "redFlags": "...",
      "learning": "..."
    },
    "purposeAndWork": {
      "naturalFlow": "...",
      "trapsToAvoid": "...",
      "onPath": "..."
    },
    "dailyPractice": ["practice 1", "practice 2", "practice 3"],
    "watchOutFor": {
      "notSelfTheme": "...",
      "distortionTriggers": "...",
      "returningToCenter": "..."
    }
  }
}`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert in integrating spiritual and psychological systems including Kabbalah, I Ching, Human Design, Myers-Briggs, and Jungian psychology. You create comprehensive, insightful soul profiles."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 6000,
      response_format: { type: "json_object" }
    })
  });
  
  if (!response.ok) {
    const errorData = await response.text();
    
    // Parse error data if it's JSON
    let parsedError;
    try {
      parsedError = JSON.parse(errorData);
    } catch {
      parsedError = errorData;
    }
    
    // Log comprehensive error details
    console.log('=== OPENAI API ERROR (Profile Generation) ===');
    console.log(`Status: ${response.status} ${response.statusText}`);
    console.log(`Headers: ${JSON.stringify(Object.fromEntries(response.headers.entries()))}`);
    console.log(`Error Body: ${JSON.stringify(parsedError, null, 2)}`);
    console.log(`Timestamp: ${new Date().toISOString()}`);
    console.log('=============================================');
    
    throw new Error(`OpenAI API error ${response.status}: ${parsedError?.error?.message || response.statusText}`);
  }
  
  const data = await response.json();
  const profileJson = data.choices[0].message.content;
  
  console.log('=== OpenAI Response ===');
  console.log(`Finish reason: ${data.choices[0].finish_reason}`);
  console.log(`Tokens used: ${data.usage?.total_tokens || 'unknown'}`);
  console.log(`Response length: ${profileJson.length} characters`);
  console.log('======================');
  
  let profile;
  try {
    profile = JSON.parse(profileJson);
  } catch (parseError) {
    console.log('ERROR: Failed to parse profile JSON');
    console.log('Raw response:', profileJson.substring(0, 500));
    throw new Error(`Failed to parse profile JSON: ${parseError.message}`);
  }
  
  // Ensure the complete Human Design data is included
  profile.humanDesign = {
    ...profile.humanDesign,
    type: humanDesignData.type,
    strategy: humanDesignData.strategy,
    authority: humanDesignData.authority,
    profile: humanDesignData.profile,
    definition: humanDesignData.definition,
    incarnationCross: humanDesignData.incarnationCross,
    notSelfTheme: humanDesignData.notSelfTheme,
    signature: humanDesignData.signature,
    centers: humanDesignData.centers,
    channels: humanDesignData.channels,
    gates: humanDesignData.gates,
    variables: humanDesignData.variables
  };
  
  return profile;
}
