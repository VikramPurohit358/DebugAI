export const analyzeWithAI = async (code, language) => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing VITE_GEMINI_API_KEY");
  }

  const prompt = `You are an expert code reviewer.
Analyze the following ${language} code.
Identify if it is likely correct. Note that undefined variables, syntax errors, or logic errors make it NOT correct.
Also classify the primary issue type as one of: "Syntax Error", "Logic Error", "Performance Issue", "Security Vulnerability", "Clean Code" (if no major errors), or "General".

Code:
\`\`\`${language}
${code}
\`\`\`

Return ONLY a valid JSON object with no markdown formatting. It must exactly match this structure:
{
  "isLikelyCorrect": boolean,
  "summary": "Short overall summary string",
  "issues": ["Issue 1", "Issue 2"],
  "suggestions": ["Suggestion 1", "Suggestion 2"],
  "issueType": "string"
}`;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          response_mime_type: "application/json"
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API Error: ${response.status}`);
    }

    const data = await response.json();
    const resultText = data.candidates[0].content.parts[0].text;
    const parsedData = JSON.parse(resultText);

    return parsedData;
  } catch (error) {
    console.error("AI Analysis failed:", error);
    throw error;
  }
};
