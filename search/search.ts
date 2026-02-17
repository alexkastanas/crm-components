/**
 * Search utilities for CRM Wizard
 * Provides Supabase FTS and LIKE query functions for searching contacts, companies, and deals
 */

import { createClient } from "@/lib/supabase/client";

export interface SearchResult {
  id: string;
  type: "contact" | "company" | "deal";
  title: string;
  subtitle?: string;
  url: string;
  highlightedText?: string;
}

export interface SearchFilters {
  types?: ("contact" | "company" | "deal")[];
  limit?: number;
}

/**
 * Perform a global search across contacts, companies, and deals
 * Uses ILIKE for simple pattern matching (basic search)
 */
export async function globalSearch(
  query: string,
  filters?: SearchFilters
): Promise<SearchResult[]> {
  const supabase = createClient();
  const results: SearchResult[] = [];
  const limit = filters?.limit || 10;
  const types = filters?.types || ["contact", "company", "deal"];

  if (!query.trim()) {
    return [];
  }

  const searchPattern = `%${query}%`;

  // Search contacts
  if (types.includes("contact")) {
    const { data: contacts } = await supabase
      .from("contacts")
      .select("id, first_name, last_name, email, job_title, company_id")
      .or(`first_name.ilike.${searchPattern},last_name.ilike.${searchPattern},email.ilike.${searchPattern}`)
      .limit(limit);

    if (contacts) {
      for (const contact of contacts) {
        results.push({
          id: contact.id,
          type: "contact",
          title: `${contact.first_name} ${contact.last_name}`,
          subtitle: contact.job_title || contact.email,
          url: `/contacts/${contact.id}`,
          highlightedText: query,
        });
      }
    }
  }

  // Search companies
  if (types.includes("company")) {
    const { data: companies } = await supabase
      .from("companies")
      .select("id, name, industry")
      .ilike("name", searchPattern)
      .limit(limit);

    if (companies) {
      for (const company of companies) {
        results.push({
          id: company.id,
          type: "company",
          title: company.name,
          subtitle: company.industry || "No industry",
          url: `/companies/${company.id}`,
          highlightedText: query,
        });
      }
    }
  }

  // Search deals
  if (types.includes("deal")) {
    const { data: deals } = await supabase
      .from("deals")
      .select("id, title, value, stage, contact_id, company_id")
      .ilike("title", searchPattern)
      .limit(limit);

    if (deals) {
      for (const deal of deals) {
        const value = deal.value ? `$${deal.value.toLocaleString()}` : "No value";
        results.push({
          id: deal.id,
          type: "deal",
          title: deal.title,
          subtitle: `${deal.stage || "No stage"} • ${value}`,
          url: `/deals/${deal.id}`,
          highlightedText: query,
        });
      }
    }
  }

  return results.slice(0, limit * types.length);
}

/**
 * Search contacts only
 */
export async function searchContacts(
  query: string,
  limit: number = 10
): Promise<SearchResult[]> {
  const supabase = createClient();
  const results: SearchResult[] = [];

  if (!query.trim()) {
    return [];
  }

  const searchPattern = `%${query}%`;
  const { data: contacts } = await supabase
    .from("contacts")
    .select("id, first_name, last_name, email, job_title, company_id")
    .or(`first_name.ilike.${searchPattern},last_name.ilike.${searchPattern},email.ilike.${searchPattern}`)
    .limit(limit);

  if (contacts) {
    for (const contact of contacts) {
      results.push({
        id: contact.id,
        type: "contact",
        title: `${contact.first_name} ${contact.last_name}`,
        subtitle: contact.job_title || contact.email,
        url: `/contacts/${contact.id}`,
      });
    }
  }

  return results;
}

/**
 * Search companies only
 */
export async function searchCompanies(
  query: string,
  limit: number = 10
): Promise<SearchResult[]> {
  const supabase = createClient();
  const results: SearchResult[] = [];

  if (!query.trim()) {
    return [];
  }

  const { data: companies } = await supabase
    .from("companies")
    .select("id, name, industry")
    .ilike("name", `%${query}%`)
    .limit(limit);

  if (companies) {
    for (const company of companies) {
      results.push({
        id: company.id,
        type: "company",
        title: company.name,
        subtitle: company.industry || "No industry",
        url: `/companies/${company.id}`,
      });
    }
  }

  return results;
}

/**
 * Search deals only
 */
export async function searchDeals(
  query: string,
  limit: number = 10
): Promise<SearchResult[]> {
  const supabase = createClient();
  const results: SearchResult[] = [];

  if (!query.trim()) {
    return [];
  }

  const { data: deals } = await supabase
    .from("deals")
    .select("id, title, value, stage")
    .ilike("title", `%${query}%`)
    .limit(limit);

  if (deals) {
    for (const deal of deals) {
      const value = deal.value ? `$${deal.value.toLocaleString()}` : "No value";
      results.push({
        id: deal.id,
        type: "deal",
        title: deal.title,
        subtitle: `${deal.stage || "No stage"} • ${value}`,
        url: `/deals/${deal.id}`,
      });
    }
  }

  return results;
}

/**
 * Get recent searches from localStorage
 */
export function getRecentSearches(): string[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const recent = localStorage.getItem("recentSearches");
    return recent ? JSON.parse(recent) : [];
  } catch {
    return [];
  }
}

/**
 * Save a search to recent searches (max 10 items)
 */
export function saveRecentSearch(query: string): void {
  if (typeof window === "undefined" || !query.trim()) {
    return;
  }

  const recent = getRecentSearches();
  const updated = [query, ...recent.filter((s) => s !== query)].slice(0, 10);
  localStorage.setItem("recentSearches", JSON.stringify(updated));
}

/**
 * Clear all recent searches
 */
export function clearRecentSearches(): void {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.removeItem("recentSearches");
}

/**
 * Highlight matching text in a string
 */
export function highlightText(text: string, query: string): string {
  if (!query.trim() || !text) {
    return text;
  }

  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  return text.replace(regex, "<mark class='bg-yellow-200 dark:bg-yellow-800'>$1</mark>");
}
