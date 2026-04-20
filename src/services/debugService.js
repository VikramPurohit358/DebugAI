export const analyzeError = (code, errorMsg) => {
  const errorLower = errorMsg.toLowerCase();
  
  if (errorLower.includes("null") || errorLower.includes("cannot read properties of null")) {
    return "Suggestion: It looks like you're trying to access a property of 'null'. Add a null check (e.g., `if (obj !== null)`) before accessing its properties, or use optional chaining (`obj?.property`).";
  }
  
  if (errorLower.includes("undefined") || errorLower.includes("is not defined")) {
    return "Suggestion: A variable is not defined or initialized. Ensure that you have declared the variable before using it, imported it if it's from another module, or checked for typos in the variable name.";
  }
  
  if (errorLower.includes("not a function")) {
    return "Suggestion: You are trying to call something that isn't a function. Check if you have a typo in the method name, or if the variable holding the function was overwritten by another value.";
  }
  
  if (errorLower.includes("syntax")) {
    return "Suggestion: There is a syntax error. Check for missing commas, unclosed brackets/braces/parentheses, or invalid characters near the reported line number.";
  }

  return "Suggestion: Generic error detected. Standard tips: 1. Read the exact line number in the stack trace. 2. console.log() variables right before that line to ensure they have expected values. 3. Look up this exact error string in official documentation.";
};
