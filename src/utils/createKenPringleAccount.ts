import { supabase } from "@/integrations/supabase/client";

export async function createKenPringleAccount() {
  try {
    console.log("Creating Ken Pringle's founding member account...");
    
    const { data, error } = await supabase.functions.invoke('admin-create-founding-member', {
      body: {
        email: 'themindscapesmedia@gmail.com',
        password: 'KenPringle2025!',
        full_name: 'Ken Pringle',
        phone: '',
        interested_services: 'Founding Membership'
      }
    });

    if (error) {
      console.error("Error creating account:", error);
      return { success: false, error };
    }

    console.log("Ken Pringle's account created successfully:", data);
    return { success: true, data };
  } catch (error) {
    console.error("Exception creating account:", error);
    return { success: false, error };
  }
}

// Uncomment the line below and run this file to create the account
// createKenPringleAccount();
