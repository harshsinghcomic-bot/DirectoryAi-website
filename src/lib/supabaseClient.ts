import { createClient } from "@supabase/supabase-js";
import { Listing, Booking } from "../types";

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || "").trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();

// Determine if Supabase is properly configured in Settings > Secrets
export const isSupabaseConfigured = !!(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith("https://") &&
  supabaseAnonKey.length > 20
);

// Create the Supabase client safely (will not crash if keys are missing)
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Return custom instructions/SQL code for the Supabase SQL Editor
export const SUPABASE_SQL_SCHEMA = `-- 1. Create the Directory Listings table
CREATE TABLE IF NOT EXISTS public.listings (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    profession TEXT NOT NULL,
    category TEXT NOT NULL,
    city TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    verified BOOLEAN DEFAULT false,
    rating NUMERIC DEFAULT 4.0,
    reviews_count INTEGER DEFAULT 0,
    experience TEXT,
    address TEXT,
    working_hours TEXT,
    complaint_type TEXT,
    source TEXT DEFAULT 'Self-Submitted & OTP Verified',
    last_updated TEXT,
    type TEXT NOT NULL,
    referrals_count INTEGER DEFAULT 0,
    dislikes_count INTEGER DEFAULT 0,
    trust_score INTEGER DEFAULT 80,
    languages JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create the Forum Posts table
CREATE TABLE IF NOT EXISTS public.forum_posts (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    author_name TEXT NOT NULL,
    author_avatar TEXT,
    content TEXT NOT NULL,
    votes INTEGER DEFAULT 0,
    replies JSONB DEFAULT '[]'::jsonb,
    time_ago TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create the Bookings table (Checkout Orders)
CREATE TABLE IF NOT EXISTS public.bookings (
    id TEXT PRIMARY KEY,
    worker_id TEXT,
    worker_name TEXT NOT NULL,
    profession TEXT NOT NULL,
    category TEXT,
    city TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    phone_shared BOOLEAN DEFAULT false,
    date TEXT NOT NULL,
    status TEXT DEFAULT 'Requested',
    rating NUMERIC DEFAULT 0,
    review_text TEXT,
    privacy_preference TEXT DEFAULT 'ActiveOnly',
    timestamp BIGINT,
    payment_status TEXT DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS) on tables for secure client-side mutations, 
-- or write simple policies allowing Select, Insert, Update for anon access.

ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous read check" ON public.listings FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anonymous insert check" ON public.listings FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anonymous update check" ON public.listings FOR UPDATE TO anon USING (true);

CREATE POLICY "Allow anonymous forum read" ON public.forum_posts FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anonymous forum insert" ON public.forum_posts FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anonymous forum update" ON public.forum_posts FOR UPDATE TO anon USING (true);

CREATE POLICY "Allow anonymous bookings read" ON public.bookings FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anonymous bookings insert" ON public.bookings FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anonymous bookings update" ON public.bookings FOR UPDATE TO anon USING (true);
`;

/**
 * Sync listings to Supabase (Upsert).
 */
export async function syncListingsToSupabase(listings: Listing[]): Promise<{ success: boolean; count: number; error?: string }> {
  if (!supabase) {
    return { success: false, count: 0, error: "Supabase client not initialized. Configure keys first." };
  }

  try {
    // Format Listing structure into Supabase SQL Column types
    const dbRows = listings.map(l => ({
      id: l.id,
      name: l.name,
      profession: l.profession,
      category: l.category,
      city: l.city,
      phone_number: l.phoneNumber,
      verified: l.verified,
      rating: l.rating,
      reviews_count: l.reviewsCount,
      experience: l.experience || null,
      address: l.address || null,
      working_hours: l.workingHours || null,
      complaint_type: l.complaintType || null,
      source: l.source || 'Self-Submitted & OTP Verified',
      last_updated: l.lastUpdated,
      type: l.type,
      referrals_count: l.referralsCount || 0,
      dislikes_count: l.dislikesCount || 0,
      trust_score: l.trustScore || 85,
      languages: JSON.stringify(l.languages || [])
    }));

    const { error } = await supabase
      .from('listings')
      .upsert(dbRows, { onConflict: 'id' });

    if (error) {
      console.error("Supabase Listings sync error:", error);
      throw error;
    }

    return { success: true, count: listings.length };
  } catch (err: any) {
    return { success: false, count: 0, error: err.message || "Failed to push to Supabase." };
  }
}

/**
 * Fetch all listings from Supabase, fallback if table doesn't exist yet.
 */
export async function fetchListingsFromSupabase(): Promise<{ success: boolean; data?: Listing[]; error?: string }> {
  if (!supabase) {
    return { success: false, error: "Supabase not initialized." };
  }

  try {
    const { data, error } = await supabase
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (!data) return { success: true, data: [] };

    // Format row structure back to typed Listings
    const formatted: Listing[] = data.map((row: any) => ({
      id: row.id,
      name: row.name,
      profession: row.profession,
      category: row.category,
      city: row.city,
      phoneNumber: row.phone_number,
      verified: row.verified,
      rating: parseFloat(row.rating),
      reviewsCount: row.reviews_count || 0,
      experience: row.experience,
      address: row.address,
      workingHours: row.working_hours,
      complaintType: row.complaint_type,
      source: row.source,
      lastUpdated: row.last_updated,
      type: row.type as any,
      referralsCount: row.referrals_count || 0,
      dislikesCount: row.dislikes_count || 0,
      trustScore: row.trust_score || 85,
      languages: typeof row.languages === 'string' 
        ? JSON.parse(row.languages) 
        : (Array.isArray(row.languages) ? row.languages : [])
    }));

    return { success: true, data: formatted };
  } catch (err: any) {
    return { success: false, error: err.message || "Table not initialized or fetch failed." };
  }
}

/**
 * Sync Forum Posts to Supabase (Upsert).
 */
export async function syncForumPostsToSupabase(posts: any[]): Promise<{ success: boolean; count: number; error?: string }> {
  if (!supabase) {
    return { success: false, count: 0, error: "Supabase client not initialized." };
  }

  try {
    const dbRows = posts.map(p => ({
      id: p.id,
      title: p.title,
      category: p.category,
      author_name: p.authorName,
      author_avatar: p.authorAvatar || null,
      content: p.content,
      votes: p.votes || 0,
      replies: JSON.stringify(p.replies || []),
      time_ago: p.timeAgo || 'Just now'
    }));

    const { error } = await supabase
      .from('forum_posts')
      .upsert(dbRows, { onConflict: 'id' });

    if (error) throw error;

    return { success: true, count: posts.length };
  } catch (err: any) {
    return { success: false, count: 0, error: err.message || "Failed to push forum posts to Supabase." };
  }
}

/**
 * Fetch all Forum Posts from Supabase.
 */
export async function fetchForumPostsFromSupabase(): Promise<{ success: boolean; data?: any[]; error?: string }> {
  if (!supabase) {
    return { success: false, error: "Supabase not initialized." };
  }

  try {
    const { data, error } = await supabase
      .from('forum_posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (!data) return { success: true, data: [] };

    const formatted = data.map((row: any) => ({
      id: row.id,
      title: row.title,
      category: row.category,
      authorName: row.author_name,
      authorAvatar: row.author_avatar,
      content: row.content,
      votes: row.votes || 0,
      timeAgo: row.time_ago || 'Just now',
      replies: typeof row.replies === 'string' 
        ? JSON.parse(row.replies) 
        : (Array.isArray(row.replies) ? row.replies : [])
    }));

    return { success: true, data: formatted };
  } catch (err: any) {
    return { success: false, error: err.message || "Forum search failed or table not found." };
  }
}

/**
 * Sync Bookings (website checkout orders) to Supabase (Upsert).
 */
export async function syncBookingsToSupabase(bookings: Booking[]): Promise<{ success: boolean; count: number; error?: string }> {
  if (!supabase) {
    return { success: false, count: 0, error: "Supabase client not initialized." };
  }

  try {
    const dbRows = bookings.map(b => ({
      id: b.id,
      worker_id: b.workerId,
      worker_name: b.workerName,
      profession: b.profession,
      category: b.category,
      city: b.city,
      customer_name: b.customerName,
      customer_phone: b.customerPhone,
      phone_shared: b.phoneShared,
      date: b.date,
      status: b.status,
      rating: b.rating,
      review_text: b.reviewText,
      privacy_preference: b.privacyPreference,
      timestamp: b.timestamp,
      payment_status: b.paymentStatus || 'Pending'
    }));

    const { error } = await supabase
      .from('bookings')
      .upsert(dbRows, { onConflict: 'id' });

    if (error) throw error;

    return { success: true, count: bookings.length };
  } catch (err: any) {
    console.error("Failed to sync bookings to Supabase:", err);
    return { success: false, count: 0, error: err.message || "Failed to push bookings to Supabase." };
  }
}

/**
 * Fetch all Bookings (website checkout orders) from Supabase.
 */
export async function fetchBookingsFromSupabase(): Promise<{ success: boolean; data?: Booking[]; error?: string }> {
  if (!supabase) {
    return { success: false, error: "Supabase not initialized." };
  }

  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (!data) return { success: true, data: [] };

    const formatted: Booking[] = data.map((row: any) => ({
      id: row.id,
      workerId: row.worker_id,
      workerName: row.worker_name,
      profession: row.profession,
      category: row.category || '',
      city: row.city,
      customerName: row.customer_name,
      customerPhone: row.customer_phone,
      phoneShared: row.phone_shared,
      date: row.date,
      status: row.status as any,
      rating: parseFloat(row.rating || 0),
      reviewText: row.review_text || '',
      privacyPreference: row.privacy_preference as any,
      timestamp: parseInt(row.timestamp || Date.now()),
      paymentStatus: row.payment_status as any || 'Pending'
    }));

    return { success: true, data: formatted };
  } catch (err: any) {
    console.warn("Failed to fetch bookings from Supabase:", err);
    return { success: false, error: err.message || "Bookings table fetch failed." };
  }
}

