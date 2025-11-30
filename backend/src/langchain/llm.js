// src/langchain/llm.js
import dotenv from "dotenv";
dotenv.config();

import OpenAI from "openai";
import Groq from "groq-sdk";
import axios from "axios";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Debug ENV
console.log("ENV LOADED:", {
  openai: process.env.OPENAI_API_KEY ? "OK" : "MISSING",
  gemini: process.env.GEMINI_API_KEY ? "OK" : "MISSING",
  groq: process.env.GROQ_API_KEY ? "OK" : "MISSING",
  deepseek: process.env.DEEPSEEK_API_KEY ? "OK" : "MISSING",
});

// Correct model names
const MODELS = {
  gemini: "gemini-1.5-flash-latest",    // Try with -latest suffix (some APIs require it)
  openai: "gpt-4o-mini",                // Fixed: correct model name
  groq: "llama-3.1-8b-instant",         // Fixed: using available model
  deepseek: "deepseek-chat",
};


// Helper wrapper - suppress verbose errors in production
const isDev = process.env.NODE_ENV !== 'production';
// Track failed providers to avoid repeated error messages
const failedProviders = new Set();

async function tryProvider(name, fn) {
  try {
    if (isDev && !failedProviders.has(name)) {
      console.log(`Trying ${name}...`);
    }
    const out = await fn();
    if (out) {
      // Reset failure tracking on success
      failedProviders.delete(name);
      failedProviders.delete('ALL_FAILED'); // Reset global failure flag
      if (isDev) console.log(`${name} succeeded`);
      return out;
    }
  } catch (err) {
    // Only log errors once per provider to reduce terminal clutter
    if (isDev && !failedProviders.has(name)) {
      failedProviders.add(name);
      const errorMsg = err.message || err.toString();
      // Extract just the key error info
      let shortMsg = errorMsg;
      if (errorMsg.includes('404')) shortMsg = 'Model not found';
      else if (errorMsg.includes('401')) shortMsg = 'Invalid API key';
      else if (errorMsg.includes('402')) shortMsg = 'Payment required';
      else if (errorMsg.includes('400')) shortMsg = 'Bad request';
      else if (errorMsg.length > 60) shortMsg = errorMsg.substring(0, 60) + '...';
      console.log(`${name} failed: ${shortMsg}`);
    }
  }
  return null;
}



export async function generateAnswer(prompt) {
  // -----------------------------------------------------------------
  // 1️⃣ GROQ (Primary - Fast & Working) - TRIED FIRST
  // -----------------------------------------------------------------
  const groqRes = await tryProvider("Groq", async () => {
    if (!process.env.GROQ_API_KEY) {
      throw new Error("GROQ_API_KEY not configured");
    }
    const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const r = await client.chat.completions.create({
      model: MODELS.groq,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const content = r.choices[0]?.message?.content;
    if (!content) {
      throw new Error("Groq returned empty response");
    }
    return content;
  });

  // Return immediately if Groq succeeds - don't try other providers
  if (groqRes) {
    if (isDev) console.log("✅ Using Groq response (fast & working)");
    return groqRes;
  }



  // -----------------------------------------------------------------
  // 2️⃣ GEMINI (Fallback - only if Groq fails)
  // -----------------------------------------------------------------
  const geminiRes = await tryProvider("Gemini", async () => {
    const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = client.getGenerativeModel({ model: MODELS.gemini });

    // **CORRECT FORMAT for 2025 Google API**
    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    });

    // Google returns result.response.text()
    return result.response.text();
  });

  if (geminiRes) return geminiRes;



  // -----------------------------------------------------------------
  // 3️⃣ OPENAI (Fallback - only if Groq & Gemini fail)
  // -----------------------------------------------------------------
  const openaiRes = await tryProvider("OpenAI", async () => {
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const r = await client.chat.completions.create({
      model: MODELS.openai,
      messages: [{ role: "user", content: prompt }],
    });

    return r.choices[0].message.content;
  });

  if (openaiRes) return openaiRes;



  // -----------------------------------------------------------------
  // 4️⃣ DEEPSEEK (Last fallback)
  // -----------------------------------------------------------------
  const deepseekRes = await tryProvider("DeepSeek", async () => {
    const r = await axios.post(
      "https://api.deepseek.com/v1/chat/completions",
      {
        model: MODELS.deepseek,
        messages: [{ role: "user", content: prompt }],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
        },
      }
    );

    return r.data.choices[0].message.content;
  });

  if (deepseekRes) return deepseekRes;

  // -----------------------------------------------------------------
  // All providers failed - return a helpful fallback message
  // Only log this once to avoid terminal spam
  if (isDev && !failedProviders.has('ALL_FAILED')) {
    failedProviders.add('ALL_FAILED');
    console.error("All AI providers failed. Please check your API keys and model configurations.");
  }
  return "I apologize, but I'm currently unable to process your request. All AI service providers are unavailable. Please check your API configuration or try again later.";
}
