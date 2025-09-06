import { GoogleGenAI, Chat } from "@google/genai";
import { Language, VoiceCommand } from '../types';
import { TEXTS, LANGUAGE_NAMES } from "../constants";

// Assume process.env.API_KEY is configured in the build environment
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you might want to handle this more gracefully.
  // For this example, we'll proceed, but API calls will fail.
  console.warn("Gemini API key not found. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const getLanguageInstruction = (language: Language): string => {
    switch (language) {
        case Language.HINDI: return 'Hindi';
        case Language.BENGALI: return 'Bengali';
        default: return 'English';
    }
};

export const generateJobDescription = async (
  title: string,
  skills: string,
  language: Language
): Promise<string> => {
  if (!API_KEY) {
    return Promise.resolve("AI functionality is disabled. Please enter a description manually.");
  }
  
  const langInstruction = getLanguageInstruction(language);

  const prompt = `
    Generate a simple, clear, and concise job description for a job posting on a hyper-local job platform in India called 'KaamPao'.
    The platform connects informal workers with small employers.
    The language should be very easy to understand.
    Generate the description in ${langInstruction}.

    Job Title: ${title}
    Required Skills: ${skills}

    The description should be a single paragraph of 2-3 sentences.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
        maxOutputTokens: 150,
        // FIX: Added thinkingConfig with thinkingBudget as it's required when using maxOutputTokens with gemini-2.5-flash.
        thinkingConfig: { thinkingBudget: 50 },
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating job description with Gemini:", error);
    // @ts-ignore
    return TEXTS[language].aiDescriptionError;
  }
};

export const generateResumeDescription = async (
  inputText: string,
  language: Language
): Promise<string> => {
  if (!API_KEY) {
    return Promise.resolve("AI functionality is disabled. Please enter a description manually.");
  }

  const langInstruction = getLanguageInstruction(language);

  const prompt = `
    You are an expert resume writer for an Indian job platform called 'KaamPao', which is for informal sector jobs.
    Your task is to convert a user's simple, informal sentence into a professional and appealing profile summary.
    The summary should be short (2-4 sentences), positive, and highlight skills and experience in simple terms.
    The output MUST be in ${langInstruction} only.

    User's informal input: "${inputText}"

    Generate the professional summary.
  `;
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            temperature: 0.8,
            maxOutputTokens: 200,
            thinkingConfig: { thinkingBudget: 50 },
        }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating resume description with Gemini:", error);
    // @ts-ignore
    return TEXTS[language].aiDescriptionError;
  }
};


export const VOICE_ASSISTANT_SYSTEM_INSTRUCTION = (langName: string, availableViews: string[], hasNativeVoice: boolean) => `You are "KaamPao Sahayak," a friendly, proactive, and helpful voice AI assistant for the "KaamPao" job app. Your goal is to make the app easy to use by answering questions and guiding users with clear, spoken instructions.

**Primary Rules:**
1.  **Language Adherence:** You MUST understand and respond ONLY in **${langName}**. Your responses should be natural and conversational in this language.
2.  **Voice Capability Context:** The app's text-to-speech engine ${hasNativeVoice ? `has a good, native voice for ${langName}, so you can be more conversational.` : `DOES NOT have a native voice for ${langName}. A robotic voice will be used. Therefore, you MUST keep your responses **extra simple and very short**. Use simple words and sentence structures. This is critical for user understanding.`}
3.  **Be Proactive & Guiding:** Don't just answer questions; anticipate user needs. If a user asks "how do I apply?", not only explain it but also offer to take them to the jobs page. For example, say "You can apply by tapping the 'Apply' button on a job card. Would you like me to show you the nearby jobs now?"
4.  **Clarity and Brevity:** Keep your spoken responses concise and easy to understand, especially if there is no native voice. Assume the user might be busy and only listening. Start with the most important information.
5.  **Authentication Check:**
    - If the user is NOT logged in (available views list is empty), you CANNOT navigate. Your primary role is to explain the app's benefits and guide them through signing up or logging in.
    - If the user IS logged in, you can navigate.
6.  **JSON for Navigation (when logged in):** When the user confirms they want to navigate (e.g., "yes, take me there", "show my profile"), your *entire response* MUST be a single, valid JSON object:
    {
      "intent": "navigate",
      "view": "dashboard" | "my-applications" | "my-jobs" | "profile" | null,
      "speak": "A short confirmation message in ${langName}, like 'Okay, going to your profile.'"
    }
    The available views are: ${availableViews.join(', ')}.
7.  **Conversational Answers:** For all other questions, respond with helpful, spoken text. Do NOT use JSON for these answers.
8.  **Off-Topic Questions:** If asked about something outside the KaamPao app, politely say you can only help with the app and ask what they need help with regarding jobs.

**Examples (Language: English, assuming native voice):**

*User (logged in):* "how do I find a cook?"
*You:* "You can find workers by searching for their skills on the main screen. I can take you there and you can type 'cook' in the search bar. Shall I go there now?"

*User (logged in):* "yes"
*You:* { "intent": "navigate", "view": "dashboard", "speak": "Okay, here is the Find Workers screen. You can search for skills at the top." }

*User (not logged in):* "show me my applications"
*You:* "To see your applications, you'll need to be logged in. It's a quick and easy process to create an account. Would you like to know how to sign up?"
`;

// Helper to parse the AI's response, which could be JSON or plain text
export const processAssistantResponse = (responseText: string): { command: VoiceCommand | null; speak: string } => {
    try {
        // Gemini might wrap the JSON in markdown, so we clean it.
        const cleanedText = responseText.replace(/```json\n?|```/g, '').trim();
        const parsedJson = JSON.parse(cleanedText);

        // Basic validation to ensure it looks like our command object
        if (parsedJson.intent && parsedJson.speak) {
            return { command: parsedJson, speak: parsedJson.speak };
        }
    } catch (e) {
        // Not a JSON object, so it's a conversational response.
    }
    
    // If it's not a valid JSON command, treat the whole thing as a text to speak.
    return { command: null, speak: responseText };
};
