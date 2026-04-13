import { supabase } from "@/integrations/supabase/client";

export async function setupKenPringleAccount() {
  try {
    console.log("Setting up Ken Pringle's founding member account...");
    
    const { data, error } = await supabase.functions.invoke('admin-create-founding-member', {
      body: {
        email: 'kpringle@wi.rr.com',
        password: 'KenPringle2025!',
        full_name: 'Ken Pringle',
        phone: '',
        interested_services: 'Founding Membership'
      }
    });

    if (error) {
      console.error("Error:", error);
      return { 
        success: false, 
        error,
        credentials: {
          email: 'kpringle@wi.rr.com',
          password: 'KenPringle2025!'
        }
      };
    }

    console.log("Account setup successful:", data);
    return { 
      success: true, 
      data,
      credentials: {
        email: 'kpringle@wi.rr.com',
        password: 'KenPringle2025!'
      }
    };
  } catch (error) {
    console.error("Exception:", error);
    return { 
      success: false, 
      error,
      credentials: {
        email: 'kpringle@wi.rr.com',
        password: 'KenPringle2025!'
      }
    };
  }
}
