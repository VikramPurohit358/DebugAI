import { analyzeWithAI } from './aiService';

export const analyzeCode = async (code, language = "JavaScript", isAuthenticated = false) => {
  if (!code || code.trim() === '') {
    return {
      isLikelyCorrect: false,
      summary: "No code provided.",
      issues: ["Empty input"],
      suggestions: ["Please paste your code to analyze."]
    };
  }

  // Dual-Mode Logic: 
  // If the user is logged in, we use Gemini for deep analysis.
  // We keep the API call server-side in production, but here we wrapper it cleanly.
  if (isAuthenticated) {
    try {
      // PROD NOTE: In production, do not hit Gemini directly from frontend.
      // E.g., await fetch('/api/analyze', { body: { code, language } })
      const aiResult = await analyzeWithAI(code, language);
      return { ...aiResult, language };
    } catch (error) {
      console.warn("AI Analysis failed (likely out of quota). Falling back to rule-based engine.");
    }
  }

  // 2. Fallback / Guest Heuristic Engine
  const issues = [];
  const suggestions = [];

  const checkBrackets = (str) => {
    const stack = [];
    const pairs = { '(': ')', '{': '}', '[': ']' };
    for (let char of str) {
      if (pairs[char]) stack.push(char);
      else if (Object.values(pairs).includes(char)) {
        if (pairs[stack.pop()] !== char) return false;
      }
    }
    return stack.length === 0;
  };

  const hasUnbalancedBrackets = !checkBrackets(code);
  const isTooShort = code.trim().length < 10;

  if (hasUnbalancedBrackets) {
    issues.push("Unbalanced brackets detected.");
    suggestions.push("Check that all your parentheses (), curly braces {}, and square brackets [] are properly closed.");
  }

  if (isTooShort) {
    issues.push("Code is very short.");
    suggestions.push("Provide more code for a comprehensive analysis.");
  }

  if (code.includes('null') || code.includes('undefined')) {
    issues.push("Explicit use of 'null' or 'undefined' found.");
    suggestions.push("Ensure you have proper null-checking.");
  }

  if (/(for|while).*\{[\s\S]*(for|while)/i.test(code)) {
    issues.push("Nested loops detected.");
    suggestions.push("Nested loops can lead to O(n²) time complexity. Consider using hash maps or array methods for better performance if possible.");
  }

  const lines = code.split('\n');
  if (lines.length > 50) {
    issues.push(`Code snippet spans ${lines.length} lines, which is quite long.`);
    suggestions.push("Consider modularizing this logic into smaller, single-responsibility functions or components.");
  }

  if (code.includes('var ')) {
    issues.push("Usage of 'var' keyword detected.");
    suggestions.push("Use 'let' and 'const' instead of 'var' for better block-scoping and reduced bug risk.");
  }

  if (code.includes('console.log')) {
    issues.push("Debug statements (console.log) found.");
    suggestions.push("Remember to remove or comment out console.log statements before deploying to production.");
  }

  if (issues.length === 0) {
    issues.push("No obvious structural issues found (Guest Mode Limitation).");
    suggestions.push("Sign in to get advanced AI pattern checking for logic bugs.");
  }

  let isLikelyCorrect = true;
  if (hasUnbalancedBrackets || isTooShort || issues.length > 1) {
    isLikelyCorrect = false;
  }

  return {
    isLikelyCorrect,
    summary: `(Guest Mode) Analyzed ${lines.length} lines of code.`,
    issues,
    suggestions,
    issueType: isLikelyCorrect ? "Clean Code" : "Guest Mode Issue",
    language
  };
};
