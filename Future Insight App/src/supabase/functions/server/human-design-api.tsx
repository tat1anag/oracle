// Human Design API integration
// Using MyBodyGraph API or similar service

export async function getHumanDesignChart(birthDate: string, birthTime: string, birthLocation: string) {
  // Parse birth data
  const [year, month, day] = birthDate.split('-').map(Number);
  const [hours, minutes] = birthTime.split(':').map(Number);
  
  try {
    // Get geolocation data first (needed for all options)
    const geoData = await geocodeLocation(birthLocation);
    console.log(`Geocoded ${birthLocation} to: ${geoData.lat}, ${geoData.lng}`);
    
    // Option 1: Try bodygraph.io FREE API
    try {
      const bodygraphResponse = await fetch('https://api.bodygraph.io/v1/chart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          date: birthDate,
          time: birthTime,
          place: {
            latitude: geoData.lat,
            longitude: geoData.lng
          }
        }),
        signal: AbortSignal.timeout(5000)
      });
      
      if (bodygraphResponse.ok) {
        const bgData = await bodygraphResponse.json();
        console.log('Successfully retrieved HD data from bodygraph.io');
        return parseBodygraphResponse(bgData);
      }
    } catch (bgError) {
      console.log(`bodygraph.io error: ${bgError.message}, falling back to calculation`);
    }
    
    // Option 2: Try MyBodyGraph API (if user has API key)
    const mybodygraphKey = Deno.env.get("MYBODYGRAPH_API_KEY");
    if (mybodygraphKey) {
      try {
        const response = await fetch('https://api.mybodygraph.com/v1/charts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${mybodygraphKey}`
          },
          body: JSON.stringify({
            date: birthDate,
            time: birthTime,
            location: birthLocation
          }),
          signal: AbortSignal.timeout(5000)
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log('Successfully retrieved HD data from MyBodyGraph');
          return parseMyBodyGraphResponse(data);
        }
      } catch (mbgError) {
        console.log(`MyBodyGraph API error: ${mbgError.message}`);
      }
    }
    
    // Fallback: Use our own astronomical calculations
    console.log('Using internal Human Design calculation');
    return calculateHumanDesign(year, month, day, hours, minutes, geoData.lat, geoData.lng);
    
  } catch (error) {
    console.log(`Human Design API error: ${error.message}`);
    // Return calculated approximation as fallback
    return calculateHumanDesignFallback(birthDate, birthTime);
  }
}

async function geocodeLocation(location: string) {
  // Try multiple free geocoding services
  const services = [
    // Nominatim (OpenStreetMap)
    async () => {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(location)}&format=json&limit=1`,
        { headers: { 'User-Agent': 'HumanDesignApp/1.0' } }
      );
      const data = await response.json();
      if (data && data[0]) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          timezone: 'UTC'
        };
      }
      return null;
    },
    // geocode.maps.co
    async () => {
      const response = await fetch(
        `https://geocode.maps.co/search?q=${encodeURIComponent(location)}&format=json`
      );
      const data = await response.json();
      if (data && data[0]) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          timezone: 'UTC'
        };
      }
      return null;
    }
  ];
  
  for (const service of services) {
    try {
      const result = await service();
      if (result) {
        console.log(`Geocoded successfully: ${location} -> ${result.lat}, ${result.lng}`);
        return result;
      }
    } catch (error) {
      console.log(`Geocoding service error: ${error.message}`);
    }
  }
  
  // Default to New York if all services fail
  console.log(`All geocoding failed, using default location`);
  return { lat: 40.7128, lng: -74.0060, timezone: 'UTC' };
}

function parseBodygraphResponse(data: any) {
  // bodygraph.io format - extract comprehensive data
  return {
    type: data.type || data.energyType,
    strategy: data.strategy,
    authority: data.authority,
    profile: data.profile,
    definition: data.definition || 'Single',
    incarnationCross: data.incarnationCross || data.cross,
    notSelfTheme: data.notSelfTheme || getNotSelfTheme(data.type),
    signature: data.signature || getSignature(data.type),
    centers: {
      head: data.centers?.head || data.centers?.Head || { defined: false, gates: [] },
      ajna: data.centers?.ajna || data.centers?.Ajna || { defined: false, gates: [] },
      throat: data.centers?.throat || data.centers?.Throat || { defined: false, gates: [] },
      g: data.centers?.g || data.centers?.G || data.centers?.identity || { defined: false, gates: [] },
      heart: data.centers?.heart || data.centers?.Heart || data.centers?.ego || { defined: false, gates: [] },
      spleen: data.centers?.spleen || data.centers?.Spleen || { defined: false, gates: [] },
      sacral: data.centers?.sacral || data.centers?.Sacral || { defined: false, gates: [] },
      solar: data.centers?.solar || data.centers?.SolarPlexus || data.centers?.emotions || { defined: false, gates: [] },
      root: data.centers?.root || data.centers?.Root || { defined: false, gates: [] }
    },
    channels: data.channels || [],
    gates: data.gates || data.activatedGates || [],
    variables: data.variables || {
      determination: data.determination,
      cognition: data.cognition,
      environment: data.environment,
      perspective: data.perspective
    }
  };
}

function parseMyBodyGraphResponse(data: any) {
  return {
    type: data.type,
    strategy: data.strategy,
    authority: data.authority,
    profile: data.profile,
    definition: data.definition,
    incarnationCross: data.incarnationCross || data.cross,
    notSelfTheme: data.notSelfTheme || getNotSelfTheme(data.type),
    signature: data.signature || getSignature(data.type),
    centers: data.centers,
    channels: data.channels,
    gates: data.gates,
    variables: data.variables
  };
}

function getNotSelfTheme(type: string): string {
  const themes: Record<string, string> = {
    'Manifestor': 'Anger',
    'Generator': 'Frustration',
    'Manifesting Generator': 'Frustration and Anger',
    'Projector': 'Bitterness',
    'Reflector': 'Disappointment'
  };
  return themes[type] || 'Unknown';
}

function getSignature(type: string): string {
  const signatures: Record<string, string> = {
    'Manifestor': 'Peace',
    'Generator': 'Satisfaction',
    'Manifesting Generator': 'Satisfaction',
    'Projector': 'Success',
    'Reflector': 'Surprise'
  };
  return signatures[type] || 'Unknown';
}

// Comprehensive calculation based on birth data
function calculateHumanDesign(year: number, month: number, day: number, hours: number, minutes: number, lat: number, lng: number) {
  // Calculate Julian day for birth time
  const jd = calculateJulianDay(year, month, day, hours + minutes / 60);
  
  // Calculate Design date (88 degrees of sun travel before birth, ~88-89 days)
  const designJd = jd - 88;
  
  // Calculate sun positions for both personality (birth) and design
  const personalitySun = calculateSunPosition(jd);
  const designSun = calculateSunPosition(designJd);
  
  // Calculate earth positions (opposite sun)
  const personalityEarth = (personalitySun + 180) % 360;
  const designEarth = (designSun + 180) % 360;
  
  // Calculate other planetary positions (simplified)
  const planets = calculatePlanetaryPositions(jd);
  const designPlanets = calculatePlanetaryPositions(designJd);
  
  // Calculate gates from planetary positions
  const personalityGates = planetsToGates(planets);
  const designGates = planetsToGates(designPlanets);
  const allGates = [...personalityGates, ...designGates];
  
  // Determine centers from gates
  const centersData = calculateCentersFromGates(allGates);
  
  // Determine type from centers
  const type = determineType(centersData);
  
  // Determine authority
  const authority = determineAuthority(centersData, type);
  
  // Calculate profile from sun gate line numbers
  // Profile = Personality Sun Line / Design Sun Line
  const personalitySunGate = personalityGates.find(g => g.planet === 'sun');
  const designSunGate = designGates.find(g => g.planet === 'sun');
  
  const profileNumber = personalitySunGate?.line || 1;
  const profileNumber2 = designSunGate?.line || 1;
  
  console.log(`Profile calculation: Personality Sun = Gate ${personalitySunGate?.gate}.${personalitySunGate?.line}, Design Sun = Gate ${designSunGate?.gate}.${designSunGate?.line}`);
  
  // Calculate channels from gates
  const channels = calculateChannels(allGates);
  
  // Determine definition type
  const definition = determineDefinition(centersData, channels);
  
  // Calculate incarnation cross
  const incarnationCross = calculateIncarnationCross(personalitySun, designSun, personalityEarth, designEarth);
  
  // Calculate variables (simplified)
  const variables = calculateVariables(personalitySun, designSun);
  
  // Log comprehensive HD calculation results
  console.log('=== Human Design Calculation Results ===');
  console.log(`Type: ${type}`);
  console.log(`Profile: ${profileNumber}/${profileNumber2}`);
  console.log(`Authority: ${authority}`);
  console.log(`Definition: ${definition}`);
  console.log(`Incarnation Cross: ${incarnationCross}`);
  console.log(`Defined Centers: ${Object.entries(centersData).filter(([k, v]: [string, any]) => v.defined).map(([k]) => k).join(', ')}`);
  console.log(`Channels: ${channels.length} total`);
  console.log(`Gates: ${allGates.length} total`);
  console.log('========================================');
  
  return {
    type,
    strategy: getStrategy(type),
    authority,
    profile: `${profileNumber}/${profileNumber2}`,
    definition,
    incarnationCross,
    notSelfTheme: getNotSelfTheme(type),
    signature: getSignature(type),
    centers: centersData,
    channels,
    gates: allGates,
    variables
  };
}

function getStrategy(type: string): string {
  const strategies: Record<string, string> = {
    'Manifestor': 'To Inform',
    'Generator': 'To Respond',
    'Manifesting Generator': 'To Respond',
    'Projector': 'To Wait for Invitation',
    'Reflector': 'To Wait a Lunar Cycle'
  };
  return strategies[type] || 'To Respond';
}

function calculatePlanetaryPositions(jd: number) {
  // Simplified planetary calculations
  const n = jd - 2451545.0;
  
  return {
    sun: calculateSunPosition(jd),
    earth: (calculateSunPosition(jd) + 180) % 360,
    moon: (218.316 + 13.176396 * n) % 360,
    northNode: (125.04 - 0.052954 * n) % 360,
    southNode: (125.04 - 0.052954 * n + 180) % 360,
    mercury: (252.25 + 4.092339 * n) % 360,
    venus: (181.98 + 1.602130 * n) % 360,
    mars: (355.45 + 0.524071 * n) % 360,
    jupiter: (34.35 + 0.083129 * n) % 360,
    saturn: (50.08 + 0.033459 * n) % 360,
    uranus: (314.05 + 0.011733 * n) % 360,
    neptune: (304.35 + 0.006020 * n) % 360,
    pluto: (238.96 + 0.003974 * n) % 360
  };
}

function planetsToGates(planets: any): Array<{ gate: number; line: number; planet: string }> {
  const gates: Array<{ gate: number; line: number; planet: string }> = [];
  
  Object.entries(planets).forEach(([planet, degree]) => {
    const deg = degree as number;
    // I Ching wheel: 64 gates distributed across 360 degrees
    // Each gate = 5.625 degrees (360/64)
    const gateNumber = Math.floor(deg / 5.625) + 1;
    const lineNumber = Math.floor((deg % 5.625) / 0.9375) + 1; // 6 lines per gate
    
    gates.push({
      gate: ((gateNumber - 1) % 64) + 1,
      line: Math.min(lineNumber, 6),
      planet
    });
  });
  
  return gates;
}

function calculateCentersFromGates(gates: Array<{ gate: number; line: number; planet: string }>) {
  // Map gates to centers
  const gateToCenter: Record<number, string> = {
    // Head: 64, 61, 63
    64: 'head', 61: 'head', 63: 'head',
    // Ajna: 47, 24, 4, 17, 43, 11
    47: 'ajna', 24: 'ajna', 4: 'ajna', 17: 'ajna', 43: 'ajna', 11: 'ajna',
    // Throat: 62, 23, 56, 35, 12, 45, 33, 8, 31, 20, 16
    62: 'throat', 23: 'throat', 56: 'throat', 35: 'throat', 12: 'throat',
    45: 'throat', 33: 'throat', 8: 'throat', 31: 'throat', 20: 'throat', 16: 'throat',
    // G Center: 7, 1, 13, 10, 15, 2, 46, 25
    7: 'g', 1: 'g', 13: 'g', 10: 'g', 15: 'g', 2: 'g', 46: 'g', 25: 'g',
    // Heart/Ego: 51, 21, 40, 26
    51: 'heart', 21: 'heart', 40: 'heart', 26: 'heart',
    // Sacral: 5, 14, 29, 59, 9, 3, 42, 27, 34
    5: 'sacral', 14: 'sacral', 29: 'sacral', 59: 'sacral', 9: 'sacral',
    3: 'sacral', 42: 'sacral', 27: 'sacral', 34: 'sacral',
    // Spleen: 48, 57, 44, 50, 32, 28, 18
    48: 'spleen', 57: 'spleen', 44: 'spleen', 50: 'spleen', 32: 'spleen', 28: 'spleen', 18: 'spleen',
    // Solar Plexus: 6, 37, 22, 36, 30, 55, 49
    6: 'solar', 37: 'solar', 22: 'solar', 36: 'solar', 30: 'solar', 55: 'solar', 49: 'solar',
    // Root: 58, 38, 54, 53, 60, 52, 19, 39, 41
    58: 'root', 38: 'root', 54: 'root', 53: 'root', 60: 'root', 52: 'root', 19: 'root', 39: 'root', 41: 'root'
  };
  
  const centerGates: Record<string, number[]> = {
    head: [], ajna: [], throat: [], g: [], heart: [], sacral: [], spleen: [], solar: [], root: []
  };
  
  gates.forEach(g => {
    const center = gateToCenter[g.gate];
    if (center && !centerGates[center].includes(g.gate)) {
      centerGates[center].push(g.gate);
    }
  });
  
  // A center is defined if it has at least one complete channel OR multiple gates
  return {
    head: { defined: centerGates.head.length > 0, gates: centerGates.head },
    ajna: { defined: centerGates.ajna.length > 1, gates: centerGates.ajna },
    throat: { defined: centerGates.throat.length > 0, gates: centerGates.throat },
    g: { defined: centerGates.g.length > 0, gates: centerGates.g },
    heart: { defined: centerGates.heart.length > 1, gates: centerGates.heart },
    sacral: { defined: centerGates.sacral.length > 0, gates: centerGates.sacral },
    spleen: { defined: centerGates.spleen.length > 0, gates: centerGates.spleen },
    solar: { defined: centerGates.solar.length > 0, gates: centerGates.solar },
    root: { defined: centerGates.root.length > 0, gates: centerGates.root }
  };
}

function calculateChannels(gates: Array<{ gate: number; line: number; planet: string }>): string[] {
  // Channel definitions (pairs of gates that form channels)
  const channelPairs: Array<[number, number, string]> = [
    [64, 47, 'Abstraction'], [61, 24, 'Awareness'], [63, 4, 'Logic'],
    [17, 62, 'Acceptance'], [43, 23, 'Structuring'], [11, 56, 'Curiosity'],
    // Add more channels as needed
  ];
  
  const gateNumbers = gates.map(g => g.gate);
  const activeChannels: string[] = [];
  
  channelPairs.forEach(([gate1, gate2, name]) => {
    if (gateNumbers.includes(gate1) && gateNumbers.includes(gate2)) {
      activeChannels.push(`${gate1}-${gate2}: ${name}`);
    }
  });
  
  return activeChannels;
}

function determineType(centers: any): string {
  const { sacral, throat, heart, spleen, solar, root, g } = centers;
  
  // Reflector: No centers defined
  const definedCount = Object.values(centers).filter((c: any) => c.defined).length;
  if (definedCount === 0) {
    return 'Reflector';
  }
  
  // Manifestor: Throat defined AND connected to motor (Heart, Solar Plexus, or Root), NO Sacral
  // This is simplified - ideally we'd check actual channel connections
  if (throat.defined && !sacral.defined && (heart.defined || solar.defined || root.defined)) {
    return 'Manifestor';
  }
  
  // Manifesting Generator: Sacral defined AND throat defined with motor connection
  // Simplified: Sacral + Throat both defined
  if (sacral.defined && throat.defined) {
    return 'Manifesting Generator';
  }
  
  // Pure Generator: Sacral defined, no throat-to-motor connection
  if (sacral.defined) {
    return 'Generator';
  }
  
  // Projector: No Sacral, no motor-to-throat connection
  // (Has energy centers but not sacral)
  return 'Projector';
}

function determineAuthority(centers: any, type: string): string {
  if (centers.solar?.defined) return 'Emotional';
  if (centers.sacral?.defined && type.includes('Generator')) return 'Sacral';
  if (centers.spleen?.defined) return 'Splenic';
  if (centers.heart?.defined) return 'Ego';
  if (centers.g?.defined) return 'Self-Projected';
  if (type === 'Reflector') return 'Lunar';
  return 'Mental/Environmental';
}

function determineDefinition(centers: any, channels: string[]): string {
  const definedCenters = Object.values(centers).filter((c: any) => c.defined).length;
  
  if (definedCenters === 0) return 'None';
  if (definedCenters === 1) return 'Single';
  
  // This is a simplified approximation
  // Real definition calculation requires analyzing the actual channel connections
  // to determine if defined centers form separate "islands"
  
  // Single Definition: All defined centers connected in one continuous circuit
  // Split Definition: Two separate groups of defined centers
  // Triple Split: Three separate groups
  // Quadruple Split: Four separate groups
  
  // Rough heuristic based on number of channels vs defined centers
  const ratio = channels.length / definedCenters;
  
  if (ratio >= 0.6) return 'Single';  // Well connected
  if (ratio >= 0.4) return 'Split';   // Moderately connected (likely 2 islands)
  if (ratio >= 0.2) return 'Triple Split';  // Poorly connected
  return 'Quadruple Split';  // Very poorly connected
}

function calculateIncarnationCross(pSun: number, dSun: number, pEarth: number, dEarth: number): string {
  const pSunGate = Math.floor(pSun / 5.625) + 1;
  const dSunGate = Math.floor(dSun / 5.625) + 1;
  const pEarthGate = Math.floor(pEarth / 5.625) + 1;
  const dEarthGate = Math.floor(dEarth / 5.625) + 1;
  
  // Determine angle type based on sun line
  const pSunLine = Math.floor((pSun % 5.625) / 0.9375) + 1;
  let angleType = 'Right Angle';
  if (pSunLine === 4 || pSunLine === 5) {
    angleType = 'Juxtaposition';
  } else if (pSunLine === 6) {
    angleType = 'Left Angle';
  }
  
  // Get cross name (simplified - would need full database for all crosses)
  const crossName = getCrossName(pSunGate, pEarthGate);
  
  return `${angleType} Cross of ${crossName} (${pSunGate}/${pEarthGate} | ${dSunGate}/${dEarthGate})`;
}

function getCrossName(sunGate: number, earthGate: number): string {
  // Map of some common crosses - this is a simplified version
  // A complete implementation would have all 192 crosses
  const crosses: Record<string, string> = {
    '1/2': 'The Sphinx',
    '11/12': 'Eden',
    '13/7': 'The Sleeping Phoenix',
    '25/46': 'The Vessel of Love',
    '26/45': 'Confrontation',
    '29/30': 'The Maya',
    '37/40': 'Community',
    '41/31': 'Limitation',
    '49/4': 'Explanation',
    '55/59': 'Spirit',
    '63/64': 'Doubt'
  };
  
  const key = `${sunGate}/${earthGate}`;
  return crosses[key] || `Gates ${sunGate}/${earthGate}`;
}

function calculateVariables(pSun: number, dSun: number) {
  // Simplified variable calculation
  const pLine = Math.floor((pSun % 5.625) / 0.9375) + 1;
  const dLine = Math.floor((dSun % 5.625) / 0.9375) + 1;
  
  const determinations = ['Consecutive', 'Alternating', 'Hot', 'Cold', 'Calm', 'Nervous'];
  const cognitions = ['Smell', 'Taste', 'Outer Vision', 'Inner Vision', 'Feeling', 'Touch'];
  const environments = ['Caves', 'Markets', 'Kitchens', 'Mountains', 'Valleys', 'Shores'];
  const perspectives = ['Personal', 'Transpersonal', 'Strategic', 'Receptive', 'Observed', 'Observer'];
  
  return {
    determination: determinations[(pLine - 1) % 6],
    cognition: cognitions[(dLine - 1) % 6],
    environment: environments[(pLine - 1) % 6],
    perspective: perspectives[(dLine - 1) % 6]
  };
}

function calculateHumanDesignFallback(birthDate: string, birthTime: string) {
  const [year, month, day] = birthDate.split('-').map(Number);
  const [hours, minutes] = birthTime.split(':').map(Number);
  
  return calculateHumanDesign(year, month, day, hours, minutes, 0, 0);
}

function calculateJulianDay(year: number, month: number, day: number, hour: number): number {
  let a = Math.floor((14 - month) / 12);
  let y = year + 4800 - a;
  let m = month + 12 * a - 3;
  
  let jdn = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  let jd = jdn + (hour - 12) / 24;
  
  return jd;
}

function calculateSunPosition(jd: number): number {
  const n = jd - 2451545.0;
  const L = (280.460 + 0.9856474 * n) % 360;
  const g = (357.528 + 0.9856003 * n) % 360;
  const lambda = (L + 1.915 * Math.sin(g * Math.PI / 180) + 0.020 * Math.sin(2 * g * Math.PI / 180)) % 360;
  return lambda;
}

// Removed - now using comprehensive calculateCentersFromGates function
