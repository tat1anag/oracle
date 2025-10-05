import { getHumanDesignChart } from './human-design-api.tsx';

// Fallback profile generator when AI is unavailable
export async function generateFallbackProfile(userData: any) {
  // Get real Human Design data
  const humanDesignData = await getHumanDesignChart(
    userData.birthDate,
    userData.birthTime,
    userData.birthLocation
  );
  // MBTI insights - using "you" language
  const mbtiInsights: Record<string, string> = {
    'INTJ': 'You possess a strategic mind and natural ability to see patterns. Your struggles often stem from your high standards and desire for independence. Growth comes through balancing your vision with emotional connection.',
    'INTP': 'You have analytical brilliance and a love of understanding systems. Challenges arise when overthinking prevents action. Your path involves trusting intuition alongside logic.',
    'ENTJ': 'You are a natural leader with decisive action. Your struggles may come from impatience or difficulty delegating. Growth involves balancing efficiency with empathy.',
    'ENTP': 'You bring innovation and adaptability. Challenges often involve follow-through and routine. Development comes through grounding your brilliant ideas in practical action.',
    'INFJ': 'You possess deep insight into others and strong values. Struggles may include perfectionism and absorbing others\' emotions. Your path involves healthy boundaries and self-compassion.',
    'INFP': 'You have idealism and creative authenticity. Challenges arise when reality doesn\'t match your vision. Growth comes through accepting imperfection while maintaining your values.',
    'ENFJ': 'You naturally inspire and guide others. Your struggles may stem from overextending yourself. Development involves caring for yourself as deeply as you care for others.',
    'ENFP': 'You bring enthusiasm and possibility-thinking. Challenges include focus and commitment. Your path involves channeling your passion into sustained action.',
    'ISTJ': 'You provide stability and reliability. Struggles may come from rigidity or resistance to change. Growth involves flexibility while maintaining your core principles.',
    'ISFJ': 'You bring nurturing and loyalty. Challenges arise when you neglect your own needs. Development comes through self-advocacy and receiving support.',
    'ESTJ': 'You organize and execute with efficiency. Your struggles may include inflexibility or impatience. Growth involves embracing different perspectives and methods.',
    'ESFJ': 'You create harmony and connection. Challenges come when seeking external validation. Your path involves internal validation and authentic self-expression.',
    'ISTP': 'You excel at problem-solving and hands-on mastery. Struggles may include emotional expression or commitment. Development comes through vulnerability and connection.',
    'ISFP': 'You bring artistic sensitivity and present-moment awareness. Challenges arise in structure and planning. Growth involves practical organization while maintaining spontaneity.',
    'ESTP': 'You thrive on action and adaptability. Your struggles may stem from impulsiveness or long-term planning. Development involves strategic thinking alongside your natural dynamism.',
    'ESFP': 'You bring joy and engagement with life. Challenges include depth and introspection. Your path involves balancing fun with meaningful reflection.'
  };

  // Use authentic Kabbalistic Reshimot (10 Sefirot) with kabbalah.info bestow/receive framework
  const kabbalisticReshimot = [
    {
      trait: 'Gevurah (Judgment/Restriction)',
      distorted: 'Restricting others to protect your ego, harsh judgment to maintain superiority, using boundaries as walls against connection',
      corrected: 'Restricting yourself to make space for others, healthy boundaries that serve mutual growth, strength used to protect and elevate others'
    },
    {
      trait: 'Hesed (Mercy/Expansion)',
      distorted: 'Giving to receive gratitude, validation, or control; kindness as manipulation; generosity to build your image',
      corrected: 'Giving purely to fulfill another\'s needs, expanding to include others\' wellbeing, bestowing without expectation of return'
    },
    {
      trait: 'Tiferet (Beauty/Balance)',
      distorted: 'Creating harmony for personal satisfaction, balancing to avoid conflict that threatens you, seeking beauty to elevate self',
      corrected: 'Creating harmony to benefit all, balancing opposing forces to reveal unity, beauty expressed to delight others'
    },
    {
      trait: 'Netzach (Victory/Endurance)',
      distorted: 'Persisting for personal achievement and recognition, enduring to prove yourself right, victory at others\' expense',
      corrected: 'Enduring challenges to serve greater purpose, persisting in giving even when unrewarded, victory through collective elevation'
    },
    {
      trait: 'Hod (Splendor/Surrender)',
      distorted: 'Surrendering when personally defeated, false humility to avoid responsibility, diminishing self out of fear',
      corrected: 'Surrendering ego to connect authentically, genuine humility that honors all, lowering yourself to uplift others'
    },
    {
      trait: 'Yesod (Foundation/Connection)',
      distorted: 'Connecting to extract from others, bonding to meet your unmet needs, relationships to fill your emptiness',
      corrected: 'Connecting to give and build others, bonding from wholeness to create unity, relationships as vehicles for mutual bestowal'
    },
    {
      trait: 'Keter (Crown/Will)',
      distorted: 'Receiving pleasure for yourself, will directed toward ego satisfaction, desire to possess and consume',
      corrected: 'Receiving in order to bestow pleasure to Creator/others, will aligned with purpose beyond self, desire transformed into giving'
    },
    {
      trait: 'Malchut (Kingdom/Manifestation)',
      distorted: 'Manifesting reality for self-interest, creating to receive glory, being in the world to get what you want',
      corrected: 'Manifesting to reveal the Creator through actions, creating to serve others, being in the world to give and elevate all'
    }
  ];

  // Split into distortion-first and joy-first
  // First 4 are typically distortion-based struggles
  const distortionFirst = kabbalisticReshimot.slice(0, 4).map((r, idx) => ({
    sefira: r.trait.split(' ')[0],
    domain: r.trait.split(' - ')[1] || r.trait,
    distorted: r.distorted,
    corrected: r.corrected,
    status: idx < 2 ? 'In Process' : 'Corrected'
  }));
  
  // Knowledge/wisdom as joy-first
  const joyFirst = [{
    sefira: 'Hochma',
    domain: 'Knowledge & Truth',
    joyfulAwakening: 'Natural curiosity, love of learning, synthesizing wisdom from multiple sources',
    correctedExpression: 'Sharing insights and guiding others to discover their own truth',
    role: 'Your guiding star showing what alignment feels like'
  }];

  // Calculate hexagrams based on birth date
  const birthDateParts = userData.birthDate.split('-');
  const year = parseInt(birthDateParts[0]);
  const month = parseInt(birthDateParts[1]);
  const day = parseInt(birthDateParts[2]);
  
  const primaryHexagram = ((year + month + day) % 64) || 1;
  const secondaryHexagram = ((year * month + day) % 64) || 2;

  return {
    myersBriggs: {
      type: userData.mbtiType,
      analysis: mbtiInsights[userData.mbtiType] || 'Your personality type reveals unique strengths and growth opportunities.'
    },
    kabbalah: {
      distortionFirst,
      joyFirst,
      synthesis: 'Your distortion-first reshimot represent your training grounds — the challenges that pressurized you into growth through breakdown. Your joy-first reshimot remind you of what natural alignment feels like. Together, they form your soul\'s curriculum, building the vessel for your unique calling.'
    },
    iChing: {
      primaryHexagram,
      secondaryHexagram,
      analysis: `Your primary life hexagram ${primaryHexagram} represents your innate nature and approach to life. Your secondary hexagram ${secondaryHexagram} shows the complementary energy you're developing. Together, these reveal the dynamic interplay of forces shaping your journey.`
    },
    humanDesign: {
      type: humanDesignData.type,
      strategy: humanDesignData.strategy,
      authority: humanDesignData.authority,
      profile: humanDesignData.profile,
      analysis: `As a ${humanDesignData.type}, your energy ${humanDesignData.type === 'Generator' || humanDesignData.type === 'Manifesting Generator' ? 'is sustainable and regenerative when aligned with what lights you up' : humanDesignData.type === 'Projector' ? 'works in focused bursts and requires recognition' : humanDesignData.type === 'Manifestor' ? 'is designed to initiate and impact' : 'is deeply influenced by your environment'}. Your ${humanDesignData.authority} authority means you make best decisions when you ${humanDesignData.authority === 'Emotional' ? 'wait through your emotional wave and gain clarity over time' : humanDesignData.authority === 'Sacral' ? 'trust your gut response in the moment' : humanDesignData.authority === 'Splenic' ? 'honor your intuitive hits in real-time' : 'honor your unique decision-making process'}. The ${humanDesignData.profile} profile indicates ${humanDesignData.profile.startsWith('1/') ? 'you need a solid foundation of knowledge' : humanDesignData.profile.startsWith('2/') ? 'you have natural gifts that emerge when called forth' : humanDesignData.profile.startsWith('3/') ? 'you learn through trial and error' : humanDesignData.profile.startsWith('4/') ? 'you build through community and influence your network' : humanDesignData.profile.startsWith('5/') ? 'you\'re here to provide practical solutions' : 'you\'re a role model through your life experience'}.`
    },
    hillmanSeed: {
      corePattern: 'The seeker of authentic expression',
      analysis: `Your soul's calling involves bridging inner truth with outer reality. The struggles you've identified - ${userData.struggles.slice(0, 2).join(' and ')} - aren't obstacles but rather the friction necessary for your growth. They represent the gap between your authentic self and conditioned patterns. Your calling is to transmute these challenges into wisdom that serves both yourself and others.`
    },
    synthesis: `Looking across all these systems, a single pattern emerges: your ${userData.mbtiType} cognitive preferences create a specific way of perceiving and processing reality, which manifests as the Kabbalistic distortions you're working with - particularly the tension between ${reshimot[0].trait.split(' ')[0]} and ${reshimot[1].trait.split(' ')[0]}. This same pattern appears in your I Ching hexagrams ${primaryHexagram} and ${secondaryHexagram}, which reveal the dynamic interplay between structure and flow in your life. Your Human Design confirms this through your Generator energy and sacral authority - you're here to respond rather than initiate, yet your personality type pushes you to strategize and control.\n\nHere's what ties it all together: your struggles around ${userData.struggles.slice(0, 2).join(' and ')} aren't separate issues - they're all expressions of the same core pattern. You came in with a specific "seed" (as Hillman would say) that requires you to learn the balance between effort and surrender, between your will and life's intelligence. Every system points to this: your MBTI shows how your mind creates this tension, Kabbalah shows the spiritual distortion it creates, I Ching shows the energetic pattern it manifests as, Human Design shows the strategy to work with it, and Hillman reveals why it had to be this way for your soul's unique calling to emerge.\n\nThe resolution isn't in fixing yourself - it's in recognizing that these aren't five separate insights but one truth seen through five lenses. As you align your will (Kabbalistic Keter) with your design (Human Design strategy), trust the process (I Ching wisdom), and work with rather than against your cognitive patterns (MBTI), the seed within you cracks open. Your struggles are the exact pressure needed to transform the pattern from distorted to corrected form.\n\nYou are precisely where you need to be. The friction you feel is the growing edge where your authentic self is emerging. Each system offers a different tool for the same transformation: learning to trust yourself while remaining open to life, to act decisively while staying receptive, to honor your unique nature while serving something beyond your ego.`
  };
}
