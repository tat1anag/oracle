import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { generateComprehensiveProfile } from "./profile-generator.tsx";
import { generateFallbackProfile } from "./fallback-profile.tsx";
import { handleInterpretRequest } from "./interpret-endpoint.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-ba961b31/health", (c) => {
  const apiKey = Deno.env.get("OPENAI_API_KEY");
  const hasKey = !!apiKey;
  const keyPreview = apiKey ? `${apiKey.substring(0, 7)}...${apiKey.substring(apiKey.length - 4)}` : 'none';
  
  return c.json({ 
    status: "ok", 
    version: "1.1.0",
    hasOpenAIKey: hasKey,
    keyPreview: keyPreview
  });
});

// Generate I Ching interpretation using LLM
app.post("/make-server-ba961b31/interpret", handleInterpretRequest);

// Sign up endpoint
app.post("/make-server-ba961b31/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    if (!email || !password || !name) {
      return c.json({ error: "Missing required fields" }, 400);
    }
    
    // Create user using Supabase Auth
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!supabaseUrl || !supabaseServiceKey) {
      return c.json({ error: "Server configuration error" }, 500);
    }
    
    const { createClient } = await import("jsr:@supabase/supabase-js@2");
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Create user with email confirmation
    // 
    // IMPORTANT SETUP REQUIRED:
    // For email verification to work, you must configure these in Supabase Dashboard:
    // 1. Authentication > Email Templates > Confirm signup template
    // 2. Authentication > URL Configuration:
    //    - Site URL: https://your-app-url.com
    //    - Redirect URLs: https://your-app-url.com/**
    // 3. Settings > Auth > SMTP Settings (or use Supabase's default email service)
    //
    // If emails aren't working, temporarily set SKIP_EMAIL_VERIFICATION=true in env vars
    const skipVerification = Deno.env.get("SKIP_EMAIL_VERIFICATION") === "true";
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      email_confirm: skipVerification // Skip verification if configured
    });
    
    if (!error && skipVerification) {
      console.log(`⚠️  Created user WITHOUT email verification (SKIP_EMAIL_VERIFICATION=true)`);
    }
    
    if (error) {
      console.log(`Error creating user: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }
    
    return c.json({ userId: data.user.id });
    
  } catch (error) {
    console.log(`Signup error: ${error}`);
    return c.json({ error: `Failed to create account: ${error.message}` }, 500);
  }
});

// Get existing profile endpoint
app.post("/make-server-ba961b31/get-profile", async (c) => {
  try {
    const { userId } = await c.req.json();
    
    if (!userId) {
      return c.json({ error: "Missing userId" }, 400);
    }
    
    // Try to fetch profile from KV store
    const profile = await kv.get(`user:${userId}:profile`);
    const userData = await kv.get(`user:${userId}:data`);
    const profileMeta = await kv.get(`user:${userId}:profileMeta`);
    
    if (!profile) {
      return c.json({ error: "Profile not found" }, 404);
    }
    
    return c.json({ 
      profile, 
      userData,
      isAIGenerated: profileMeta?.isAIGenerated !== false 
    });
    
  } catch (error) {
    console.log(`Error fetching profile: ${error}`);
    return c.json({ error: `Failed to fetch profile: ${error.message}` }, 500);
  }
});

// Generate comprehensive profile endpoint
app.post("/make-server-ba961b31/generate-profile", async (c) => {
  try {
    const { userId, userData } = await c.req.json();
    
    console.log('Profile generation request:', { userId: userId || 'none', userDataKeys: Object.keys(userData || {}) });
    
    if (!userData) {
      console.log('ERROR: Missing userData');
      return c.json({ error: "Missing required data: userData is required" }, 400);
    }
    
    // Validate userData has required fields
    const requiredFields = ['name', 'birthDate', 'birthTime', 'birthLocation', 'mbtiType', 'struggles'];
    const missingFields = requiredFields.filter(field => !userData[field]);
    
    if (missingFields.length > 0) {
      console.log('ERROR: Missing required userData fields:', missingFields);
      return c.json({ error: `Missing required fields: ${missingFields.join(', ')}` }, 400);
    }
    
    let profile;
    let isAIGenerated = false;
    
    try {
      // Try to generate AI profile first
      profile = await generateComprehensiveProfile(userData);
      isAIGenerated = true;
      console.log(`Generated AI profile for user ${userId}`);
    } catch (aiError) {
      // If AI fails (rate limit, etc), use fallback
      console.log(`AI profile generation failed (${aiError.message}), using fallback`);
      profile = await generateFallbackProfile(userData);
      isAIGenerated = false;
    }
    
    // Save user data and profile to KV store (only if userId provided)
    if (userId) {
      await kv.set(`user:${userId}:data`, userData);
      await kv.set(`user:${userId}:profile`, profile);
      await kv.set(`user:${userId}:profileMeta`, { 
        isAIGenerated, 
        createdAt: new Date().toISOString() 
      });
      console.log(`Profile saved to KV store for user ${userId}`);
    } else {
      console.log('⚠️ No userId provided - profile generated but not saved');
    }
    
    return c.json({ profile, isAIGenerated });
    
  } catch (error) {
    console.log(`Profile generation error: ${error}`);
    return c.json({ error: `Failed to generate profile: ${error.message}` }, 500);
  }
});

Deno.serve(app.fetch);
