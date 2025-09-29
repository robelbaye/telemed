require('dotenv').config();
const supabase = require('./src/config/supabase');

async function testSupabaseConnection() {
  try {
    if (!supabase) {
      console.log('Supabase client not initialized - credentials not provided');
      console.log('To use Supabase:');
      console.log('1. Sign up at https://supabase.com');
      console.log('2. Create a new project');
      console.log('3. Get your project URL and API key');
      console.log('4. Update your .env file with SUPABASE_URL and SUPABASE_KEY');
      return;
    }
    
    console.log('Testing Supabase connection...');
    
    // Try a simple query to test connection
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .limit(1);
    
    if (error) {
      console.log('Supabase connection test error:', error.message);
      console.log('This might be expected if tables are not created yet');
    } else {
      console.log('Supabase connection successful');
      console.log('Data retrieved:', data);
    }
  } catch (err) {
    console.error('Supabase connection test failed:', err.message);
  }
}

testSupabaseConnection();