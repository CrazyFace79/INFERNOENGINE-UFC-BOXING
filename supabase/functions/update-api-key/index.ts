import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Only these secrets can be validated via this endpoint
const TESTABLE_APIS: Record<string, (key: string) => Promise<boolean>> = {
  THE_ODDS_API_KEY: async (key: string) => {
    try {
      const res = await fetch(
        `https://api.the-odds-api.com/v4/sports?apiKey=${key}`
      );
      return res.ok;
    } catch {
      return false;
    }
  },
  RAPIDAPI_KEY: async (key: string) => {
    try {
      // Try odds-api1 first (primary RapidAPI source)
      const res1 = await fetch(
        "https://odds-api1.p.rapidapi.com/sports",
        {
          headers: {
            "x-rapidapi-key": key,
            "x-rapidapi-host": "odds-api1.p.rapidapi.com",
          },
        }
      );
      if (res1.ok) return true;

      // Fallback: try mma-fighter-stats
      const res2 = await fetch(
        "https://mma-fighter-stats.p.rapidapi.com/fighter?name=Conor+McGregor",
        {
          headers: {
            "x-rapidapi-key": key,
            "x-rapidapi-host": "mma-fighter-stats.p.rapidapi.com",
          },
        }
      );
      return res2.ok;
    } catch {
      return false;
    }
  },
  API_SPORTS_KEY: async (key: string) => {
    try {
      const res = await fetch(
        "https://v1.mma.api-sports.io/fighters?search=McGregor",
        {
          headers: {
            "x-rapidapi-host": "v1.mma.api-sports.io",
            "x-apisports-key": key,
          },
        }
      );
      return res.ok;
    } catch {
      return false;
    }
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { secretName, value } = await req.json();

    if (!secretName || !value || typeof value !== "string" || value.trim().length < 5) {
      return new Response(
        JSON.stringify({ error: "Se requiere secretName y un value válido (min 5 chars)" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const testFn = TESTABLE_APIS[secretName];
    if (!testFn) {
      return new Response(
        JSON.stringify({ error: "Este secreto no se puede actualizar desde aquí" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate the key actually works before telling the user to save it
    console.log(`Validating API key for ${secretName}...`);
    const isValid = await testFn(value.trim());

    if (!isValid) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          valid: false,
          error: "La API key proporcionada no es válida o no tiene acceso. Verifica que sea correcta." 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Key is valid - tell the user it works
    // Note: Actual secret storage must be done via Lovable Cloud secrets panel
    console.log(`API key for ${secretName} validated successfully`);
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        valid: true,
        secretName, 
        message: "API key válida. Actualiza el secreto en el panel de Lovable Cloud." 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Error in update-api-key:", err);
    return new Response(
      JSON.stringify({ error: "Error interno del servidor" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
