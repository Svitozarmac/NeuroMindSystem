/**
 * Environment Variable Diagnostics
 * Helps diagnose why VITE_OPENAI_API_KEY might not be loading
 */

export function diagnoseEnvironmentVariables() {
  const env = import.meta.env;
  
  console.group('🔍 Environment Variable Diagnostics');
  
  // Check MODE
  console.log('Environment Mode:', env.MODE);
  console.log('Is Dev:', env.DEV);
  console.log('Is Prod:', env.PROD);
  
  // List all VITE_ prefixed variables
  const viteVars = Object.keys(env).filter(key => key.startsWith('VITE_'));
  console.log('All VITE_ variables:', viteVars);
  
  // Check specifically for OpenAI
  const openaiVars = Object.keys(env).filter(key => 
    key.includes('OPENAI') || key.includes('openai') || key.includes('OPEN_AI')
  );
  console.log('OpenAI-related variables:', openaiVars.length > 0 ? openaiVars : 'None found');
  
  // Check the specific variable
  const apiKey = env.VITE_OPENAI_API_KEY;
  console.log('VITE_OPENAI_API_KEY:', {
    exists: !!apiKey,
    type: typeof apiKey,
    length: apiKey?.length || 0,
    isString: typeof apiKey === 'string',
    isEmpty: apiKey === '' || apiKey === undefined || apiKey === null
  });
  
  // Check if other VITE_ vars are working (like Supabase)
  const supabaseUrl = env.VITE_SUPABASE_URL;
  console.log('VITE_SUPABASE_URL (for comparison):', {
    exists: !!supabaseUrl,
    length: supabaseUrl?.length || 0
  });
  
  // Check import.meta.env structure
  console.log('import.meta.env keys count:', Object.keys(env).length);
  console.log('Sample env keys:', Object.keys(env).slice(0, 10));
  
  console.groupEnd();
  
  return {
    hasApiKey: !!apiKey && apiKey.length > 0,
    allViteVars: viteVars,
    openaiVars: openaiVars,
    mode: env.MODE,
    supabaseWorking: !!supabaseUrl
  };
}

