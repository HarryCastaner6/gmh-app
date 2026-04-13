import { supabase } from '@/integrations/supabase/client';

export async function createSophiaAdminAccount(adminTasksToken?: string) {
  try {
    console.log('Creating Sophia admin account...');

    const options: any = {
      body: {
        email: 'sophia@getmyselfhelp.com',
        password: 'Glory2GodAlways2023!'
      },
      headers: {}
    };

    if (adminTasksToken) {
      options.headers['Authorization'] = `Bearer ${adminTasksToken}`;
    } else {
      // Try to use current session JWT so existing admins can run this without the secret
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (token) {
        options.headers['Authorization'] = `Bearer ${token}`;
      }
    }

    const { data, error } = await supabase.functions.invoke('create-admin-user', options);

    if (error) {
      console.error('Error creating admin account:', error);
      const anyErr: any = error as any;
      return { success: false, error: anyErr?.message || 'Error', status: anyErr?.status };
    }

    console.log('Admin account created successfully:', data);
    return { success: true, data };
  } catch (error: any) {
    console.error('Unexpected error:', error);
    return { success: false, error: error?.message || 'Unexpected error occurred' };
  }
}