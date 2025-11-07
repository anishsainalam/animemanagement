import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-eeebad03/health", (c) => {
  return c.json({ status: "ok" });
});

// Signup route
app.post("/make-server-eeebad03/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    if (!email || !password || !name) {
      return c.json({ error: "Email, password, and name are required" }, 400);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log(`Signup error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true, user: data.user });
  } catch (error) {
    console.log(`Signup error during user creation: ${error}`);
    return c.json({ error: String(error) }, 500);
  }
});

// User routes
app.post("/make-server-eeebad03/users", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userData = await c.req.json();
    const userId = userData.user_id || `user_${Date.now()}`;
    await kv.set(`user:${userId}`, userData);
    return c.json({ success: true, userId });
  } catch (error) {
    console.log(`Error creating user: ${error}`);
    return c.json({ error: String(error) }, 500);
  }
});

app.get("/make-server-eeebad03/users", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const users = await kv.getByPrefix('user:');
    return c.json({ users });
  } catch (error) {
    console.log(`Error fetching users: ${error}`);
    return c.json({ error: String(error) }, 500);
  }
});

// Anime routes
app.post("/make-server-eeebad03/anime", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const animeData = await c.req.json();
    const animeId = `anime_${Date.now()}`;
    await kv.set(`anime:${animeId}`, animeData);
    return c.json({ success: true, animeId });
  } catch (error) {
    console.log(`Error creating anime: ${error}`);
    return c.json({ error: String(error) }, 500);
  }
});

app.get("/make-server-eeebad03/anime", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const anime = await kv.getByPrefix('anime:');
    return c.json({ anime });
  } catch (error) {
    console.log(`Error fetching anime: ${error}`);
    return c.json({ error: String(error) }, 500);
  }
});

// Character routes
app.post("/make-server-eeebad03/characters", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const characterData = await c.req.json();
    const characterId = `character_${Date.now()}`;
    await kv.set(`character:${characterId}`, characterData);
    return c.json({ success: true, characterId });
  } catch (error) {
    console.log(`Error creating character: ${error}`);
    return c.json({ error: String(error) }, 500);
  }
});

app.get("/make-server-eeebad03/characters", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const characters = await kv.getByPrefix('character:');
    return c.json({ characters });
  } catch (error) {
    console.log(`Error fetching characters: ${error}`);
    return c.json({ error: String(error) }, 500);
  }
});

// Review routes
app.post("/make-server-eeebad03/reviews", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const reviewData = await c.req.json();
    const reviewId = `review_${Date.now()}`;
    await kv.set(`review:${reviewId}`, reviewData);
    return c.json({ success: true, reviewId });
  } catch (error) {
    console.log(`Error creating review: ${error}`);
    return c.json({ error: String(error) }, 500);
  }
});

app.get("/make-server-eeebad03/reviews", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const reviews = await kv.getByPrefix('review:');
    return c.json({ reviews });
  } catch (error) {
    console.log(`Error fetching reviews: ${error}`);
    return c.json({ error: String(error) }, 500);
  }
});

// Club routes
app.post("/make-server-eeebad03/clubs", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const clubData = await c.req.json();
    const clubId = `club_${Date.now()}`;
    await kv.set(`club:${clubId}`, clubData);
    return c.json({ success: true, clubId });
  } catch (error) {
    console.log(`Error creating club: ${error}`);
    return c.json({ error: String(error) }, 500);
  }
});

app.get("/make-server-eeebad03/clubs", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const clubs = await kv.getByPrefix('club:');
    return c.json({ clubs });
  } catch (error) {
    console.log(`Error fetching clubs: ${error}`);
    return c.json({ error: String(error) }, 500);
  }
});

// Membership routes
app.post("/make-server-eeebad03/memberships", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const membershipData = await c.req.json();
    const membershipId = `membership_${Date.now()}`;
    await kv.set(`membership:${membershipId}`, membershipData);
    return c.json({ success: true, membershipId });
  } catch (error) {
    console.log(`Error creating membership: ${error}`);
    return c.json({ error: String(error) }, 500);
  }
});

app.get("/make-server-eeebad03/memberships", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const memberships = await kv.getByPrefix('membership:');
    return c.json({ memberships });
  } catch (error) {
    console.log(`Error fetching memberships: ${error}`);
    return c.json({ error: String(error) }, 500);
  }
});

Deno.serve(app.fetch);