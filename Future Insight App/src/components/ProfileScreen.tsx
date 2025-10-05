import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { MarkdownRenderer } from './MarkdownRenderer';
import { ArrowLeft, User, Star, Compass, Brain, Heart, Sparkles, Plus, MessageCircle, Send, Target, Users, Briefcase, Zap, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ProfileData {
  myersBriggs: {
    type: string;
    analysis: string;
  };
  kabbalah: {
    distortionFirst?: Array<{
      sefira: string;
      domain: string;
      distorted: string;
      corrected: string;
      status: string;
    }>;
    joyFirst?: Array<{
      sefira: string;
      domain: string;
      joyfulAwakening: string;
      correctedExpression: string;
      role: string;
    }>;
    synthesis?: string;
    // Legacy format support
    reshimot?: Array<{
      trait: string;
      distorted: string;
      corrected: string;
    }>;
  };
  iChing: {
    primaryHexagram: number;
    secondaryHexagram: number;
    analysis: string;
  };
  humanDesign: {
    type: string;
    strategy: string;
    authority: string;
    profile: string;
    analysis: string;
  };
  hillmanSeed: {
    corePattern: string;
    analysis: string;
  };
  synthesis: string;
  guidance?: {
    rightNow: string[];
    workingWithDesign: {
      strategy: string;
      authority: string;
      profile: string;
    };
    relationships: {
      howYouConnect: string;
      redFlags: string;
      learning: string;
    };
    purposeAndWork: {
      naturalFlow: string;
      trapsToAvoid: string;
      onPath: string;
    };
    dailyPractice: string[];
    watchOutFor: {
      notSelfTheme: string;
      distortionTriggers: string;
      returningToCenter: string;
    };
  };
}

interface ProfileScreenProps {
  profile: ProfileData;
  isAIGenerated: boolean;
  onBack: () => void;
  onCastOracle?: (question: string) => void;
  onAddStruggles?: (newStruggles: string[]) => void;
  onAskAboutProfile?: (question: string) => void;
}

export function ProfileScreen({ profile, isAIGenerated, onBack, onCastOracle, onAddStruggles, onAskAboutProfile }: ProfileScreenProps) {
  const [oracleQuestion, setOracleQuestion] = useState('');
  const [profileQuestion, setProfileQuestion] = useState('');
  const [showAddStruggles, setShowAddStruggles] = useState(false);
  const [newStruggle, setNewStruggle] = useState('');
  const [strugglesInput, setStrugglesInput] = useState<string[]>([]);
  const [showProfileChat, setShowProfileChat] = useState(false);

  const handleCastOracle = () => {
    if (oracleQuestion.trim() && onCastOracle) {
      onCastOracle(oracleQuestion.trim());
      setOracleQuestion('');
    }
  };

  const handleAddStruggleField = () => {
    if (newStruggle.trim()) {
      setStrugglesInput([...strugglesInput, newStruggle.trim()]);
      setNewStruggle('');
    }
  };

  const handleRemoveStruggle = (index: number) => {
    setStrugglesInput(strugglesInput.filter((_, i) => i !== index));
  };

  const handleSubmitStruggles = () => {
    if (strugglesInput.length > 0 && onAddStruggles) {
      onAddStruggles(strugglesInput);
      setStrugglesInput([]);
      setShowAddStruggles(false);
    }
  };

  const handleAskProfileQuestion = () => {
    if (profileQuestion.trim() && onAskAboutProfile) {
      onAskAboutProfile(profileQuestion.trim());
      setProfileQuestion('');
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20 p-6">
      <div className="max-w-4xl mx-auto">
        <Button
          onClick={onBack}
          variant="ghost"
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Oracle
        </Button>

        {!isAIGenerated && (
          <Card className="p-4 mb-6 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <p className="text-blue-900 dark:text-blue-100">
              <span className="inline-block mr-2">ℹ️</span>
              AI profile generation unavailable (rate limit). This profile uses traditional wisdom from multiple systems. 
              For a fully personalized AI analysis, try again in a few minutes.
            </p>
          </Card>
        )}

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 mb-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600">
            <User className="w-10 h-10 text-white" />
          </div>
          <h1 className="mb-4">Your Soul Profile</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            A comprehensive integration of ancient wisdom and modern psychology
          </p>
        </div>

        {/* Oracle Question Input */}
        {onCastOracle && (
          <Card className="p-6 mb-6 bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950/30 dark:to-indigo-950/30 border-2 border-purple-200 dark:border-purple-800">
            <h3 className="mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              Ask the I Ching Oracle
            </h3>
            <div className="flex gap-3">
              <Input
                value={oracleQuestion}
                onChange={(e) => setOracleQuestion(e.target.value)}
                placeholder="What guidance do you seek from the oracle?"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleCastOracle();
                  }
                }}
                className="flex-1"
              />
              <Button
                onClick={handleCastOracle}
                disabled={!oracleQuestion.trim()}
                className="shrink-0"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Cast Oracle
              </Button>
            </div>
          </Card>
        )}

        {/* Ask About Profile */}
        {onAskAboutProfile && (
          <Card className="p-6 mb-6 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30 border-2 border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-blue-600" />
                Ask About Your Profile
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowProfileChat(!showProfileChat)}
              >
                {showProfileChat ? 'Hide' : 'Show'}
              </Button>
            </div>
            {showProfileChat && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Ask questions to understand your soul profile better
                </p>
                <Textarea
                  value={profileQuestion}
                  onChange={(e) => setProfileQuestion(e.target.value)}
                  placeholder="E.g., How can I align my Myers-Briggs type with my Human Design strategy?"
                  className="min-h-24"
                />
                <Button
                  onClick={handleAskProfileQuestion}
                  disabled={!profileQuestion.trim()}
                  className="w-full"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Ask Question
                </Button>
              </div>
            )}
          </Card>
        )}

        {/* Myers-Briggs */}
        <Card className="p-8 mb-6">
          <h3 className="mb-4 flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" />
            Myers-Briggs: {profile.myersBriggs.type}
          </h3>
          <p className="text-muted-foreground">{profile.myersBriggs.analysis}</p>
        </Card>

        {/* Kabbalah */}
        <Card className="p-8 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-indigo-600" />
              Kabbalistic Reshimot
            </h3>
            {onAddStruggles && (
              <Button
                variant="outline"
                onClick={() => {
                  console.log('Add Struggles clicked, current state:', showAddStruggles);
                  setShowAddStruggles(!showAddStruggles);
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                {showAddStruggles ? 'Cancel' : 'Add Struggles'}
              </Button>
            )}
          </div>
          
          {showAddStruggles && onAddStruggles && (
            <div className="mb-6 p-4 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg border-2 border-indigo-200 dark:border-indigo-800">
              <h4 className="mb-3">Add New Life Struggles</h4>
              <p className="text-sm text-muted-foreground mb-4">
                These will be analyzed as new Reshimot patterns in your profile
              </p>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    value={newStruggle}
                    onChange={(e) => setNewStruggle(e.target.value)}
                    placeholder="Describe a struggle or challenge..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddStruggleField();
                      }
                    }}
                  />
                  <Button onClick={handleAddStruggleField} disabled={!newStruggle.trim()}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {strugglesInput.length > 0 && (
                  <div className="space-y-2">
                    {strugglesInput.map((struggle, idx) => (
                      <div key={idx} className="flex items-center gap-2 p-2 bg-white dark:bg-gray-800 rounded">
                        <p className="text-sm flex-1">{struggle}</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveStruggle(idx)}
                        >
                          ×
                        </Button>
                      </div>
                    ))}
                    <Button onClick={handleSubmitStruggles} className="w-full">
                      Submit New Struggles
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
          
          <div className="space-y-6">
            {/* Distortion-First Reshimot */}
            {profile.kabbalah.distortionFirst && profile.kabbalah.distortionFirst.length > 0 && (
              <div>
                <h4 className="mb-3 text-indigo-600 dark:text-indigo-400">Awakened Through Distortion First</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  These came as pain, collapse, or craving before they started to correct
                </p>
                <div className="space-y-3">
                  {profile.kabbalah.distortionFirst.map((reshima, index) => (
                    <div key={index} className="p-4 bg-muted/50 rounded-lg border-l-4 border-red-400 dark:border-red-600">
                      <div className="flex items-start justify-between mb-2">
                        <h4>{reshima.sefira} - {reshima.domain}</h4>
                        <span className={`text-xs px-2 py-1 rounded ${
                          reshima.status === 'Corrected' 
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' 
                            : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
                        }`}>
                          {reshima.status}
                        </span>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-red-600 dark:text-red-400 mb-1">Distorted (Reception for Self):</p>
                          <p className="text-sm">{reshima.distorted}</p>
                        </div>
                        <div>
                          <p className="text-sm text-green-600 dark:text-green-400 mb-1">Corrected (Reception to Bestow):</p>
                          <p className="text-sm">{reshima.corrected}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Joy-First Reshimot */}
            {profile.kabbalah.joyFirst && profile.kabbalah.joyFirst.length > 0 && (
              <div>
                <h4 className="mb-3 text-indigo-600 dark:text-indigo-400">Awakened Through Joy First</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  These arose as attraction, curiosity, and flow — not collapse
                </p>
                <div className="space-y-3">
                  {profile.kabbalah.joyFirst.map((reshima, index) => (
                    <div key={index} className="p-4 bg-muted/50 rounded-lg border-l-4 border-blue-400 dark:border-blue-600">
                      <h4 className="mb-2">{reshima.sefira} - {reshima.domain}</h4>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-blue-600 dark:text-blue-400 mb-1">Joyful Awakening:</p>
                          <p className="text-sm">{reshima.joyfulAwakening}</p>
                        </div>
                        <div>
                          <p className="text-sm text-green-600 dark:text-green-400 mb-1">Already Serving:</p>
                          <p className="text-sm">{reshima.correctedExpression}</p>
                        </div>
                        <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded">
                          <p className="text-sm italic text-blue-800 dark:text-blue-200">{reshima.role}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Synthesis */}
            {profile.kabbalah.synthesis && (
              <div className="p-4 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 rounded-lg border border-indigo-200 dark:border-indigo-800">
                <h4 className="mb-2 text-indigo-600 dark:text-indigo-400">Your Soul's Curriculum</h4>
                <p className="text-sm">{profile.kabbalah.synthesis}</p>
              </div>
            )}

            {/* Legacy format fallback */}
            {profile.kabbalah.reshimot && !profile.kabbalah.distortionFirst && (
              <div className="space-y-3">
                {profile.kabbalah.reshimot.map((reshima, index) => (
                  <div key={index} className="p-4 bg-muted/50 rounded-lg">
                    <h4 className="mb-2">{reshima.trait}</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Distorted Expression:</p>
                        <p className="text-sm">{reshima.distorted}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Corrected Expression:</p>
                        <p className="text-sm">{reshima.corrected}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Human Design */}
        <Card className="p-8 mb-6">
          <h3 className="mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-orange-600" />
            Human Design
          </h3>
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm text-muted-foreground">Type</p>
              <p>{profile.humanDesign.type}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Strategy</p>
              <p>{profile.humanDesign.strategy}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Authority</p>
              <p>{profile.humanDesign.authority}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Profile</p>
              <p>{profile.humanDesign.profile}</p>
            </div>
          </div>
          <p className="text-muted-foreground">{profile.humanDesign.analysis}</p>
        </Card>

        {/* I Ching */}
        <Card className="p-8 mb-6">
          <h3 className="mb-4 flex items-center gap-2">
            <Compass className="w-5 h-5 text-green-600" />
            I Ching Life Hexagrams
          </h3>
          <div className="mb-4">
            <p className="text-sm text-muted-foreground">Primary: Hexagram {profile.iChing.primaryHexagram}</p>
            <p className="text-sm text-muted-foreground">Secondary: Hexagram {profile.iChing.secondaryHexagram}</p>
          </div>
          <p className="text-muted-foreground">{profile.iChing.analysis}</p>
        </Card>

        {/* Hillman's Seed */}
        <Card className="p-8 mb-6">
          <h3 className="mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-pink-600" />
            Soul's Calling (Hillman)
          </h3>
          <h4 className="mb-2">{profile.hillmanSeed.corePattern}</h4>
          <p className="text-muted-foreground">{profile.hillmanSeed.analysis}</p>
        </Card>

        {/* Integrated Understanding */}
        <Card className="p-8 mb-6 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 border-2 border-indigo-200 dark:border-indigo-800">
          <h2 className="mb-4 flex items-center gap-2">
            <Star className="w-6 h-6 text-indigo-600" />
            Integrated Understanding
          </h2>
          <MarkdownRenderer content={profile.synthesis} />
        </Card>

        {/* Practical Guidance */}
        {profile.guidance && (
          <Card className="p-8 mb-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border-2 border-green-200 dark:border-green-800">
            <h2 className="mb-6 flex items-center gap-2">
              <Target className="w-6 h-6 text-green-600" />
              Your Path Forward
            </h2>

            {/* Right Now */}
            <div className="mb-6">
              <h3 className="mb-3 flex items-center gap-2 text-green-600 dark:text-green-400">
                <Zap className="w-5 h-5" />
                Right Now (This Week)
              </h3>
              <div className="space-y-2">
                {profile.guidance.rightNow.map((action, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
                    <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
                    <p className="text-sm">{action}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Working With Your Design */}
            <div className="mb-6">
              <h3 className="mb-3 flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <Compass className="w-5 h-5" />
                Working With Your Design
              </h3>
              <div className="grid md:grid-cols-3 gap-3">
                <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                  <p className="text-xs text-blue-600 dark:text-blue-400 mb-1">Strategy</p>
                  <p className="text-sm">{profile.guidance.workingWithDesign.strategy}</p>
                </div>
                <div className="p-3 bg-purple-50 dark:bg-purple-950/30 rounded-lg">
                  <p className="text-xs text-purple-600 dark:text-purple-400 mb-1">Authority</p>
                  <p className="text-sm">{profile.guidance.workingWithDesign.authority}</p>
                </div>
                <div className="p-3 bg-pink-50 dark:bg-pink-950/30 rounded-lg">
                  <p className="text-xs text-pink-600 dark:text-pink-400 mb-1">Profile</p>
                  <p className="text-sm">{profile.guidance.workingWithDesign.profile}</p>
                </div>
              </div>
            </div>

            {/* Relationships */}
            <div className="mb-6">
              <h3 className="mb-3 flex items-center gap-2 text-pink-600 dark:text-pink-400">
                <Users className="w-5 h-5" />
                Relationships & Connection
              </h3>
              <div className="space-y-3">
                <div className="p-3 bg-pink-50 dark:bg-pink-950/30 rounded-lg">
                  <p className="text-xs text-pink-600 dark:text-pink-400 mb-1">How You Connect</p>
                  <p className="text-sm">{profile.guidance.relationships.howYouConnect}</p>
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-xs text-red-600 dark:text-red-400 mb-1">⚠️ Red Flags</p>
                  <p className="text-sm">{profile.guidance.relationships.redFlags}</p>
                </div>
                <div className="p-3 bg-purple-50 dark:bg-purple-950/30 rounded-lg">
                  <p className="text-xs text-purple-600 dark:text-purple-400 mb-1">What You're Learning</p>
                  <p className="text-sm">{profile.guidance.relationships.learning}</p>
                </div>
              </div>
            </div>

            {/* Purpose & Work */}
            <div className="mb-6">
              <h3 className="mb-3 flex items-center gap-2 text-orange-600 dark:text-orange-400">
                <Briefcase className="w-5 h-5" />
                Purpose & Work
              </h3>
              <div className="space-y-3">
                <div className="p-3 bg-green-50 dark:bg-green-950/30 rounded-lg">
                  <p className="text-xs text-green-600 dark:text-green-400 mb-1">Natural Flow</p>
                  <p className="text-sm">{profile.guidance.purposeAndWork.naturalFlow}</p>
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-xs text-red-600 dark:text-red-400 mb-1">⚠️ Traps to Avoid</p>
                  <p className="text-sm">{profile.guidance.purposeAndWork.trapsToAvoid}</p>
                </div>
                <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                  <p className="text-xs text-blue-600 dark:text-blue-400 mb-1">You're On Path When...</p>
                  <p className="text-sm">{profile.guidance.purposeAndWork.onPath}</p>
                </div>
              </div>
            </div>

            {/* Daily Practice */}
            <div className="mb-6">
              <h3 className="mb-3 flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                <Sparkles className="w-5 h-5" />
                Daily Practice
              </h3>
              <div className="space-y-2">
                {profile.guidance.dailyPractice.map((practice, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center shrink-0">
                      <span className="text-sm text-indigo-600 dark:text-indigo-400">{index + 1}</span>
                    </div>
                    <p className="text-sm">{practice}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Watch Out For */}
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-red-600 dark:text-red-400">
                <AlertTriangle className="w-5 h-5" />
                Watch Out For
              </h3>
              <div className="space-y-3">
                <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-xs text-red-600 dark:text-red-400 mb-1">Not-Self Theme</p>
                  <p className="text-sm">{profile.guidance.watchOutFor.notSelfTheme}</p>
                </div>
                <div className="p-3 bg-yellow-50 dark:bg-yellow-950/30 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <p className="text-xs text-yellow-700 dark:text-yellow-400 mb-1">Distortion Triggers</p>
                  <p className="text-sm">{profile.guidance.watchOutFor.distortionTriggers}</p>
                </div>
                <div className="p-3 bg-green-50 dark:bg-green-950/30 rounded-lg">
                  <p className="text-xs text-green-600 dark:text-green-400 mb-1">✓ Returning to Center</p>
                  <p className="text-sm">{profile.guidance.watchOutFor.returningToCenter}</p>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
