require("dotenv").config();

let aiClient;

async function getAIClient() {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is missing in .env file");
    }

    if (!aiClient) {
        const { GoogleGenAI } = await import("@google/genai");

        aiClient = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });
    }

    return aiClient;
}

// Generate content using Gemini
async function generateAIText(prompt) {
    try {
        const ai = await getAIClient();

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
            contents: prompt
        });

        return response.text;

    } catch (error) {
        console.error("Gemini AI Error:", error.message);
        throw new Error("AI content generation failed");
    }
}

// Generate quiz from study notes
async function generateQuizFromNotes(notes, numberOfQuestions = 5) {
    if (!notes || typeof notes !== "string") {
        throw new Error("Valid study notes are required");
    }

    const prompt = `
You are an educational quiz generator.

Create ${numberOfQuestions} multiple-choice questions
based ONLY on the following study notes.

Return ONLY valid JSON in this format:

{
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Option A",
      "explanation": "Short explanation"
    }
  ]
}

Study Notes:
${notes}
`;

    const result = await generateAIText(prompt);

    const cleanedResult = result
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

    const parsedResult = JSON.parse(cleanedResult);

    if (!Array.isArray(parsedResult.questions)) {
        throw new Error("Invalid quiz response from AI");
    }

    return parsedResult.questions;
}

// Answer questions using study notes
async function answerQuestionFromNotes(notes, question) {
    if (!notes || typeof notes !== "string") {
        throw new Error("Valid study notes are required");
    }

    if (!question || typeof question !== "string") {
        throw new Error("Valid question is required");
    }

    const prompt = `
Answer the student's question using ONLY the information
available in the study notes.

If the answer is not available in the notes,
clearly say that the notes do not contain the answer.

Study Notes:
${notes}

Student Question:
${question}
`;

    return await generateAIText(prompt);
}

module.exports = {
    generateAIText,
    generateQuizFromNotes,
    answerQuestionFromNotes
};