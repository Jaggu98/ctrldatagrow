import { supabase } from '../lib/supabase';
import { ResourceItem, ResourceItemInsert } from '../types/database';
import { confirmChanged, MutationResult } from '../lib/adminRecords';

/** The link to open, or null while a resource is priced (no payment exists) or has no file yet. */
export const getResourceLink = (resource: Pick<ResourceItem, 'price' | 'link_url'>): string | null => {
  const link = resource.link_url?.trim() || '';
  return resource.price === 0 && /^https?:\/\//i.test(link) ? link : null;
};

/**
 * Convert a Google Drive image share link into a direct thumbnail URL that <img> tags can render.
 * Leaves regular image URLs and relative paths unchanged.
 */
export const toDirectImageUrl = (rawUrl?: string | null): string | null => {
  const url = rawUrl?.trim() || '';
  if (!url) return null;

  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
  if (fileMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${fileMatch[1]}&sz=w1000`;
  }

  const openMatch = url.match(/drive\.google\.com\/open\?.*?[&?]id=([^&#]+)/i);
  if (openMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${openMatch[1]}&sz=w1000`;
  }

  return url;
};

// Starter list shown while the resources table is empty or unreachable
export const DEFAULT_RESOURCES: ResourceItem[] = [
  {
    id: 'default-book-1',
    title: 'SQL & MySQL Master Handbook',
    type: 'book',
    category: 'sql',
    badge: 'FREE BOOK',
    badge_type: 'free',
    description: 'Core joins, window functions, indexing, and query optimization patterns for technical rounds.',
    price: 0,
    link_text: 'Read Book',
    link_url: '#',
    cover_image_url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    author: 'Ctrl Data Grow Editorial',
    tag: 'SQL & MySQL',
    content_preview: 'Covers CTEs, recursive queries, indexing strategies, GROUP BY aggregations, and MySQL schema design best practices.',
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'default-guide-1',
    title: 'Business Analytics Toolkit',
    type: 'toolkit',
    category: 'analytics',
    badge: 'FREE GUIDE',
    badge_type: 'free',
    description: 'Foundations of business metrics, KPIs, cohort analyses, and diagnostic data frameworks.',
    price: 0,
    link_text: 'Explore Toolkit',
    link_url: '#',
    cover_image_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
    author: 'CDG Research Wing',
    tag: 'Business Analytics',
    content_preview: 'Learn churn rates, CAC/LTV funnels, unit economics, and data-driven storytelling techniques for college presentations.',
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'default-guide-2',
    title: 'Python for Data Analytics Kit',
    type: 'toolkit',
    category: 'python',
    badge: 'FREE GUIDE',
    badge_type: 'free',
    description: 'Pandas, NumPy, and data wrangling blueprints with Jupyter starter notebooks.',
    price: 0,
    link_text: 'Open Python Kit',
    link_url: '#',
    cover_image_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80',
    author: 'CDG Mentors',
    tag: 'Python',
    content_preview: 'Clean real-world messy datasets, automate exploratory data analysis, and build automated visualization pipelines in Python.',
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'default-book-2',
    title: 'Practical Data-Driven Decision Making',
    type: 'book',
    category: 'career',
    badge: 'RECOMMENDED BOOK',
    badge_type: 'free',
    description: 'Comprehensive handbook on structuring messy business problems, stakeholder communication, and analytical thinking.',
    price: 0,
    link_text: 'Read Book',
    link_url: '#',
    cover_image_url: '/images/engagement-mentorship.jpg',
    author: 'Vikram Malhotra & CDG Experts',
    tag: 'Career Growth',
    content_preview: 'Essential reading for college seniors and entry-level analysts moving into tech consulting and data strategy roles.',
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'default-blueprint-1',
    title: 'Power BI & Tableau Blueprint Pack',
    type: 'blueprint',
    category: 'bi',
    badge: 'PREMIUM',
    badge_type: 'premium',
    description: 'Complete interactive dashboard templates, DAX formulas, and visual storytelling kits.',
    price: 19,
    link_text: 'Unlock Blueprints',
    link_url: '#',
    cover_image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
    author: 'Business Intelligence Labs',
    tag: 'Power BI & Tableau',
    content_preview: '10 production-grade dashboard templates in Power BI and Tableau with DAX calculated measures, data models, and executive palettes.',
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

/**
 * Fetch all published resources for public display
 */
export const fetchPublicResources = async (): Promise<ResourceItem[]> => {
  try {
    const { data, error } = await supabase
      .from('resources')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return DEFAULT_RESOURCES;
    }
    return data as ResourceItem[];
  } catch {
    return DEFAULT_RESOURCES;
  }
};

/**
 * Fetch all resources (including drafts) for Admin
 */
export const fetchAdminResources = async (): Promise<{ resources: ResourceItem[]; error?: string }> => {
  try {
    const { data, error } = await supabase
      .from('resources')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return { resources: [], error: error.message };
    }
    return { resources: (data as ResourceItem[]) || [] };
  } catch (err: any) {
    return { resources: [], error: err.message };
  }
};

/**
 * Create a new Book or Learning Resource (Admin)
 */
export const createResource = async (
  input: ResourceItemInsert
): Promise<{ success: boolean; data?: ResourceItem; error?: string }> => {
  try {
    const { data, error } = await supabase
      .from('resources')
      .insert([input])
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true, data: data as ResourceItem };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};

/**
 * Update an existing Resource (Admin)
 */
export const updateResource = async (
  id: string,
  updates: Partial<ResourceItemInsert>
): Promise<MutationResult> =>
  confirmChanged(
    await supabase
      .from('resources')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('id')
  );

/**
 * Delete a Resource (Admin)
 */
export const deleteResource = async (id: string): Promise<MutationResult> =>
  confirmChanged(await supabase.from('resources').delete().eq('id', id).select('id'));
