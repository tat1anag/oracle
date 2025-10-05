import React, { useState, useEffect } from 'react';
import { QuestionScreen } from './components/QuestionScreen';
import { ReadingScreen } from './components/ReadingScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { SignUpScreen } from './components/onboarding/SignUpScreen';
import { SignInScreen } from './components/onboarding/SignInScreen';
import { CheckEmailScreen } from './components/onboarding/CheckEmailScreen';
import { ConfirmingEmailScreen } from './components/onboarding/ConfirmingEmailScreen';
import { BirthDetailsScreen } from './components/onboarding/BirthDetailsScreen';
import { MyersBriggsScreen } from './components/onboarding/MyersBriggsScreen';
import { StrugglesScreen } from './components/onboarding/StrugglesScreen';
import { ProfileLoadingScreen } from './components/onboarding/ProfileLoadingScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { DebugPanel } from './components/DebugPanel';
import { generateReading, generateLLMExplanation } from './data/iching';
import type { Reading } from './data/iching';
import { projectId, publicAnonKey } from './utils/supabase/info';
import { supabase } from './utils/supabase/client';

type Screen = 'question' | 'reading' | 'loading' | 'signin' | 'signup' | 'checkEmail' | 'confirmingEmail' | 'birthDetails' | 'myersBriggs' | 'struggles' | 'profileLoading' | 'profile';

interface UserData {
  name: string;
  email: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  mbtiType: string;
  struggles: string[];
}

// Map screens to URL paths
const SCREEN_TO_PATH: Record<Screen, string> = {
  question: '/',
  reading: '/reading',
  loading: '/loading',
  signin: '/signin',
  signup: '/signup',
  checkEmail: '/check-email',
  confirmingEmail: '/confirming',
  birthDetails: '/onboarding/birth',
  myersBriggs: '/onboarding/personality',
  struggles: '/onboarding/struggles',
  profileLoading: '/profile/loading',
  profile: '/profile'
};

const PATH_TO_SCREEN: Record<string, Screen> = Object.entries(SCREEN_TO_PATH).reduce(
  (acc, [screen, path]) => ({ ...acc, [path]: screen as Screen }),
  {}
);

// Get initial screen from URL
function getInitialScreen(): Screen {
  // Check for email confirmation in hash first (Supabase uses hash for auth)
  const hash = window.location.hash;
  if (hash && (hash.includes('access_token') || hash.includes('type=signup') || hash.includes('type=recovery'))) {
    return 'confirmingEmail';
  }
  
  // Check query string for path
  const params = new URLSearchParams(window.location.search);
  const path = params.get('path') || '/';
  return PATH_TO_SCREEN[path] || 'question';
}

export default function App() {
  const [screen, setScreen] = useState<Screen>(getInitialScreen);
  const [userId, setUserId] = useState<string | null>(null);
  const [userData, setUserData] = useState<Partial<UserData>>({});
  const [profileData, setProfileData] = useState<any>(null);
  const [profileIsAI, setProfileIsAI] = useState<boolean>(true);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [currentReading, setCurrentReading] = useState<Reading | null>(null);
  const [currentExplanation, setCurrentExplanation] = useState('');
  const [isAIGenerated, setIsAIGenerated] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | undefined>();
  const [lastRequestTime, setLastRequestTime] = useState<number>(0);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  
  // Cooldown period in milliseconds (30 seconds between AI requests)
  const COOLDOWN_MS = 30000;
  
  // Navigate to a screen and update URL
  const navigate = (newScreen: Screen) => {
    setScreen(newScreen);
    const path = SCREEN_TO_PATH[newScreen];
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.set('path', path);
    window.history.pushState({}, '', newUrl);
  };
  
  // Handle browser back/forward navigation
  React.useEffect(() => {
    const handleNavigation = () => {
      // Check for email confirmation in hash (Supabase auth callback)
      const hash = window.location.hash;
      if (hash && (hash.includes('access_token') || hash.includes('type=signup') || hash.includes('type=recovery'))) {
        console.log('✅ Detected email confirmation hash');
        if (screen !== 'confirmingEmail') {
          setScreen('confirmingEmail');
        }
        return;
      }
      
      // Extract path from query string
      const params = new URLSearchParams(window.location.search);
      const path = params.get('path');
      
      // Only update screen if there's a path parameter AND it's different from current
      if (path) {
        const newScreen = PATH_TO_SCREEN[path];
        if (newScreen && newScreen !== screen) {
          console.log(`Navigation: ${screen} → ${newScreen}`);
          setScreen(newScreen);
        }
      }
    };
    
    // Listen for both popstate (back/forward) and hashchange (auth callbacks)
    window.addEventListener('popstate', handleNavigation);
    window.addEventListener('hashchange', handleNavigation);
    return () => {
      window.removeEventListener('popstate', handleNavigation);
      window.removeEventListener('hashchange', handleNavigation);
    };
  }, [screen]);
  
  React.useEffect(() => {
    if (cooldownRemaining > 0) {
      const timer = setTimeout(() => {
        setCooldownRemaining(Math.max(0, cooldownRemaining - 1000));
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldownRemaining]);
  
  const handleCast = async (question: string) => {
    const reading = generateReading(question);
    setCurrentQuestion(question);
    setCurrentReading(reading);
    navigate('loading');
    
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTime;
    const shouldUseAI = timeSinceLastRequest >= COOLDOWN_MS || lastRequestTime === 0;
    
    // Generate the LLM explanation asynchronously
    const result = await generateLLMExplanation(question, reading, !shouldUseAI);
    
    if (result.isAIGenerated) {
      setLastRequestTime(now);
      setCooldownRemaining(COOLDOWN_MS);
    }
    
    setCurrentExplanation(result.interpretation);
    setIsAIGenerated(result.isAIGenerated);
    setErrorMessage(result.errorMessage);
    navigate('reading');
  };
  
  const handleBack = () => {
    navigate('question');
    setCurrentQuestion('');
    setCurrentReading(null);
    setCurrentExplanation('');
    setIsAIGenerated(true);
    setErrorMessage(undefined);
  };
  
  const handleStartProfile = () => {
    navigate('signup');
  };
  
  const handleShowSignIn = () => {
    navigate('signin');
  };
  
  const handleShowSignUp = () => {
    navigate('signup');
  };
  
  const handleSignIn = async (email: string, password: string) => {
    try {
      // Sign in with email and password
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) {
        throw new Error(error.message);
      }
      
      if (!data.user) {
        throw new Error('No user data returned');
      }
      
      // Set the user ID and load their profile
      const signedInUserId = data.user.id;
      setUserId(signedInUserId);
      
      // Try to fetch existing profile from KV store
      const profileResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ba961b31/get-profile`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ userId: signedInUserId })
        }
      );
      
      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        if (profileData.profile) {
          setProfileData(profileData.profile);
          setProfileIsAI(profileData.isAIGenerated !== false);
          setUserData(profileData.userData || {});
          navigate('profile');
          return;
        }
      }
      
      // If no profile exists, redirect to onboarding
      setUserData({ email, name: data.user.user_metadata?.name || '' });
      navigate('birthDetails');
      
    } catch (error: any) {
      throw error;
    }
  };
  
  const handleSignUp = async (email: string, password: string, name: string) => {
    try {
      // Get the current URL and use it for redirect
      // This ensures the magic link redirects to the actual preview environment
      const currentUrl = window.location.origin;
      
      console.log('Signing up with redirect URL:', currentUrl);
      console.log('Full window location:', window.location.href);
      
      // Use Supabase client-side signup to trigger confirmation email
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name
          },
          emailRedirectTo: 'https://plant-tall-09768624.figma.site'
        }
      });
      
      if (error) {
        console.error('Signup error:', error);
        throw new Error(error.message);
      }
      
      console.log('Signup response:', data);
      console.log('User identities:', data.user?.identities);
      
      // Check if user already exists
      if (data.user && data.user.identities && data.user.identities.length === 0) {
        // User already exists but hasn't confirmed email
        console.log('⚠️ User already exists - no email will be sent!');
        alert(`This email is already registered!\n\nTo receive a new confirmation email:\n1. Go to Supabase Dashboard\n2. Authentication → Users\n3. Find and DELETE your user (${email})\n4. Try signing up again\n\nOR use a different email address.`);
        return;
      }
      
      // Check if signup succeeded
      if (!data.user) {
        throw new Error('Signup failed - no user data returned');
      }
      
      console.log('✅ New user created, email should be sent');
      
      // Store user data in localStorage so it persists across redirect
      const tempUserData = { name, email };
      localStorage.setItem('pendingUserData', JSON.stringify(tempUserData));
      
      // Don't set userId yet - wait for email confirmation
      setUserData(tempUserData);
      navigate('checkEmail');
    } catch (error: any) {
      throw error;
    }
  };
  
  const handleEmailConfirmed = (confirmedUserId: string) => {
    console.log('✅ Email confirmed for user:', confirmedUserId);
    
    // Restore user data from localStorage if available
    const pendingData = localStorage.getItem('pendingUserData');
    console.log('Checking localStorage for pendingUserData:', pendingData);
    
    if (pendingData) {
      try {
        const parsedData = JSON.parse(pendingData);
        console.log('✅ Restored user data from localStorage:', parsedData);
        setUserData(parsedData);
        // DON'T remove from localStorage yet - keep it for the onboarding flow
      } catch (e) {
        console.error('Failed to parse pendingUserData:', e);
      }
    } else {
      console.warn('⚠️ No pendingUserData found in localStorage!');
      console.log('Current userData state:', userData);
    }
    
    setUserId(confirmedUserId);
    
    // Clear the hash before navigating (remove auth tokens)
    window.location.hash = '';
    
    navigate('birthDetails');
  };
  
  const handleEmailConfirmError = (error: string) => {
    console.error('❌ Email confirmation error:', error);
    alert(`Email confirmation failed: ${error}\n\nYou'll be redirected to the homepage.`);
    // Redirect to question screen
    setTimeout(() => {
      navigate('question');
    }, 2000);
  };
  
  const handleSkipVerification = () => {
    // Inform user they need to enable the env variable
    alert(`Email verification setup required!\n\nTo skip email verification temporarily:\n\n1. Go to Supabase Dashboard > Edge Functions > Environment Variables\n2. Add: SKIP_EMAIL_VERIFICATION = true\n3. Redeploy the function\n4. Try signing up again\n\nOR configure email properly:\n1. Auth > Email Templates\n2. Auth > URL Configuration\n3. Settings > SMTP Settings`);
  };
  
  const handleBirthDetails = (birthDate: string, birthTime: string, birthLocation: string) => {
    // Get persisted data from localStorage in case state was lost
    const pendingData = localStorage.getItem('pendingUserData');
    let baseData = userData;
    
    if (pendingData && Object.keys(userData).length === 0) {
      console.log('⚠️ userData state was empty, restoring from localStorage');
      baseData = JSON.parse(pendingData);
    }
    
    const updatedData = { ...baseData, birthDate, birthTime, birthLocation };
    console.log('After birth details, userData:', updatedData);
    
    // Update both state and localStorage
    setUserData(updatedData);
    localStorage.setItem('pendingUserData', JSON.stringify(updatedData));
    
    navigate('myersBriggs');
  };
  
  const handleMyersBriggs = (mbtiType: string) => {
    // Get persisted data from localStorage in case state was lost
    const pendingData = localStorage.getItem('pendingUserData');
    let baseData = userData;
    
    if (pendingData && Object.keys(userData).length < 3) {
      console.log('⚠️ userData state incomplete, restoring from localStorage');
      baseData = JSON.parse(pendingData);
    }
    
    const updatedData = { ...baseData, mbtiType };
    console.log('After Myers-Briggs, userData:', updatedData);
    
    // Update both state and localStorage
    setUserData(updatedData);
    localStorage.setItem('pendingUserData', JSON.stringify(updatedData));
    
    navigate('struggles');
  };
  
  const handleStruggles = async (struggles: string[]) => {
    // Get persisted data from localStorage in case state was lost
    const pendingData = localStorage.getItem('pendingUserData');
    let baseData = userData;
    
    if (pendingData) {
      console.log('Restoring final userData from localStorage');
      baseData = JSON.parse(pendingData);
    }
    
    const completeUserData = { ...baseData, struggles } as UserData;
    setUserData(completeUserData);
    
    // Clean up localStorage now that we have complete data
    localStorage.removeItem('pendingUserData');
    
    navigate('profileLoading');
    
    console.log('=== Generating Profile ===');
    console.log('UserId:', userId);
    console.log('UserData:', completeUserData);
    console.log('========================');
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ba961b31/generate-profile`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            userId,
            userData: completeUserData
          })
        }
      );
      
      const data = await response.json();
      
      if (!response.ok) {
        console.error('Profile generation failed:', data);
        throw new Error(data.error || 'Failed to generate profile');
      }
      
      console.log('Profile generated successfully:', data);
      setProfileData(data.profile);
      setProfileIsAI(data.isAIGenerated !== false);
      navigate('profile');
    } catch (error: any) {
      console.error('Error generating profile:', error);
      console.error('Full error details:', {
        message: error.message,
        stack: error.stack,
        userData
      });
      alert(`Unable to generate profile: ${error.message}\n\nCheck browser console for details.`);
      navigate('question');
    }
  };
  
  const handleBackFromProfile = () => {
    navigate('question');
  };
  
  const handleCastOracleFromProfile = (question: string) => {
    handleCast(question);
  };
  
  const handleAddStruggles = async (newStruggles: string[]) => {
    if (!userId || !userData) return;
    
    // Merge new struggles with existing ones
    const existingStruggles = (userData.struggles || []) as string[];
    const allStruggles = [...existingStruggles, ...newStruggles];
    const updatedUserData = { ...userData, struggles: allStruggles } as UserData;
    setUserData(updatedUserData);
    
    // Regenerate profile with new struggles
    navigate('profileLoading');
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-ba961b31/generate-profile`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            userId,
            userData: updatedUserData
          })
        }
      );
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to regenerate profile');
      }
      
      setProfileData(data.profile);
      setProfileIsAI(data.isAIGenerated !== false);
      navigate('profile');
    } catch (error) {
      console.error('Error regenerating profile:', error);
      alert('Unable to update profile. Your new struggles were saved but the analysis failed. Please try again later.');
      navigate('profile');
    }
  };
  
  const handleAskAboutProfile = async (question: string) => {
    if (!profileData) return;
    
    // TODO: Implement profile question endpoint
    // For now, we'll show an alert
    alert(`Profile question asked: ${question}\n\nThis feature will provide AI analysis of your profile based on your question.`);
  };
  
  if (screen === 'question') {
    return <QuestionScreen onCast={handleCast} cooldownSeconds={Math.ceil(cooldownRemaining / 1000)} onSignIn={handleShowSignIn} onSignUp={handleShowSignUp} />;
  }
  
  if (screen === 'signin') {
    return <SignInScreen onSignIn={handleSignIn} onBack={handleBack} onSignUp={handleShowSignUp} />;
  }
  
  if (screen === 'loading' && currentReading) {
    return <LoadingScreen hexagram={currentReading.presentHexagram} />;
  }
  
  if (screen === 'reading' && currentReading) {
    return (
      <ReadingScreen
        question={currentQuestion}
        reading={currentReading}
        explanation={currentExplanation}
        isAIGenerated={isAIGenerated}
        errorMessage={errorMessage}
        onBack={handleBack}
        onStartProfile={handleStartProfile}
      />
    );
  }
  
  if (screen === 'signup') {
    return <SignUpScreen onSignUp={handleSignUp} onBack={handleBack} onSignIn={handleShowSignIn} />;
  }
  
  if (screen === 'checkEmail') {
    return <CheckEmailScreen email={userData.email || ''} onSkipVerification={handleSkipVerification} />;
  }
  
  if (screen === 'confirmingEmail') {
    return (
      <ConfirmingEmailScreen 
        onConfirmed={handleEmailConfirmed}
        onError={handleEmailConfirmError}
      />
    );
  }
  
  if (screen === 'birthDetails') {
    return <BirthDetailsScreen onContinue={handleBirthDetails} />;
  }
  
  if (screen === 'myersBriggs') {
    return <MyersBriggsScreen onContinue={handleMyersBriggs} />;
  }
  
  if (screen === 'struggles') {
    return <StrugglesScreen onContinue={handleStruggles} />;
  }
  
  if (screen === 'profileLoading') {
    return <ProfileLoadingScreen />;
  }
  
  if (screen === 'profile' && profileData) {
    return (
      <ProfileScreen 
        profile={profileData} 
        isAIGenerated={profileIsAI} 
        onBack={handleBackFromProfile}
        onCastOracle={handleCastOracleFromProfile}
        onAddStruggles={handleAddStruggles}
        onAskAboutProfile={handleAskAboutProfile}
      />
    );
  }
  
  return null;
}