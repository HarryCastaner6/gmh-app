import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    
    const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    console.log('Creating support admin user...')

    // Create the support admin user
    const { data: userData, error: userError } = await adminClient.auth.admin.createUser({
      email: 'support@dreams2realityuniversity.com',
      password: 'Goated1994!',
      email_confirm: true,
      user_metadata: {
        full_name: 'Support Dreams2Reality',
        email: 'support@dreams2realityuniversity.com'
      }
    })

    if (userError) {
      console.error('Error creating user:', userError)
      
      // If user already exists, try to update password
      if (userError.message.includes('already registered')) {
        console.log('User exists, updating password...')
        
        // Get existing user
        const { data: existingUsers } = await adminClient.auth.admin.listUsers()
        const existingUser = existingUsers.users.find(u => u.email === 'support@dreams2realityuniversity.com')
        
        if (existingUser) {
          const { error: updateError } = await adminClient.auth.admin.updateUserById(existingUser.id, {
            password: 'Goated1994!'
          })
          
          if (updateError) {
            throw updateError
          }
          console.log('Password updated successfully')
        }
      } else {
        throw userError
      }
    }

    // Get the user ID
    const { data: users } = await adminClient.auth.admin.listUsers()
    const user = users.users.find(u => u.email === 'support@dreams2realityuniversity.com')
    
    if (!user) {
      throw new Error('User not found after creation')
    }

    console.log('User created/updated, creating profile...')

    // Create or update profile
    const { error: profileError } = await adminClient
      .from('profiles')
      .upsert({
        id: user.id,
        email: 'support@dreams2realityuniversity.com',
        full_name: 'Support Dreams2Reality',
        is_admin: true,
        account_type: 'mentor'
      })

    if (profileError) {
      console.error('Error creating profile:', profileError)
      throw profileError
    }

    console.log('Support admin user created successfully')

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Support admin user created successfully',
        userId: user.id 
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )

  } catch (error) {
    console.error('Error in create-support-admin function:', error)
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({ 
        error: errorMessage,
        details: error 
      }),
      { 
        status: 400,
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )
  }
})