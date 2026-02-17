import { createClient } from "@supabase/supabase-js";
import { Deal, PipelineStage, DealFormData } from "./types";

// Initialize Supabase client - pass your own client or use environment variables
const getSupabaseClient = (supabaseUrl: string, supabaseKey: string) => {
  return createClient(supabaseUrl, supabaseKey);
};

export async function getDeals(supabaseUrl: string, supabaseKey: string): Promise<Deal[]> {
  const supabase = getSupabaseClient(supabaseUrl, supabaseKey);
  
  const { data, error } = await supabase
    .from("deals")
    .select(`
      *,
      pipeline_stages:stage(name, color),
      contacts:contact_id(first_name, last_name),
      companies:company_id(name)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching deals:", error);
    return [];
  }

  return (data || []).map((deal: Record<string, unknown>) => ({
    ...deal,
    stage_name: (deal.pipeline_stages as { name: string } | null)?.name || "",
    stage_color: (deal.pipeline_stages as { color: string } | null)?.color || "#6B7280",
    contact_name: (deal.contacts as { first_name: string; last_name: string } | null)
      ? `${(deal.contacts as { first_name: string }).first_name} ${(deal.contacts as { last_name: string }).last_name || ""}`
      : null,
    company_name: (deal.companies as { name: string } | null)?.name || null,
  })) as Deal[];
}

export async function getDealById(supabaseUrl: string, supabaseKey: string, id: string): Promise<Deal | null> {
  const supabase = getSupabaseClient(supabaseUrl, supabaseKey);
  
  const { data, error } = await supabase
    .from("deals")
    .select(`
      *,
      pipeline_stages:stage(name, color),
      contacts:contact_id(first_name, last_name),
      companies:company_id(name)
    `)
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching deal:", error);
    return null;
  }

  return {
    ...data,
    stage_name: (data.pipeline_stages as { name: string } | null)?.name || "",
    stage_color: (data.pipeline_stages as { color: string } | null)?.color || "#6B7280",
    contact_name: (data.contacts as { first_name: string; last_name: string } | null)
      ? `${(data.contacts as { first_name: string }).first_name} ${(data.contacts as { last_name: string }).last_name || ""}`
      : null,
    company_name: (data.companies as { name: string } | null)?.name || null,
  } as Deal;
}

export async function getPipelineStages(supabaseUrl: string, supabaseKey: string): Promise<PipelineStage[]> {
  const supabase = getSupabaseClient(supabaseUrl, supabaseKey);
  
  const { data, error } = await supabase
    .from("pipeline_stages")
    .select("*")
    .order("order", { ascending: true });

  if (error) {
    console.error("Error fetching pipeline stages:", error);
    return [];
  }

  return data || [];
}

export async function createDeal(
  supabaseUrl: string, 
  supabaseKey: string, 
  data: DealFormData,
  userId: string,
  orgId: string
): Promise<Deal | null> {
  const supabase = getSupabaseClient(supabaseUrl, supabaseKey);

  const { data: deal, error } = await supabase
    .from("deals")
    .insert({
      name: data.name,
      value: data.value,
      stage: data.stage,
      contact_id: data.contact_id || null,
      company_id: data.company_id || null,
      expected_close_date: data.expected_close_date || null,
      probability: data.probability || null,
      description: data.description || null,
      org_id: orgId,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating deal:", error);
    throw error;
  }

  return deal;
}

export async function updateDeal(
  supabaseUrl: string, 
  supabaseKey: string, 
  id: string, 
  data: Partial<DealFormData>
): Promise<Deal | null> {
  const supabase = getSupabaseClient(supabaseUrl, supabaseKey);
  
  const updateData: Record<string, unknown> = {};
  
  if (data.name !== undefined) updateData.name = data.name;
  if (data.value !== undefined) updateData.value = data.value;
  if (data.stage !== undefined) updateData.stage = data.stage;
  if (data.contact_id !== undefined) updateData.contact_id = data.contact_id || null;
  if (data.company_id !== undefined) updateData.company_id = data.company_id || null;
  if (data.expected_close_date !== undefined) updateData.expected_close_date = data.expected_close_date || null;
  if (data.probability !== undefined) updateData.probability = data.probability;
  if (data.description !== undefined) updateData.description = data.description || null;

  const { data: deal, error } = await supabase
    .from("deals")
    .update(updateData)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating deal:", error);
    throw error;
  }

  return deal;
}

export async function deleteDeal(supabaseUrl: string, supabaseKey: string, id: string): Promise<void> {
  const supabase = getSupabaseClient(supabaseUrl, supabaseKey);
  
  const { error } = await supabase
    .from("deals")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting deal:", error);
    throw error;
  }
}

export async function getDealsByStage(supabaseUrl: string, supabaseKey: string, stageId: string): Promise<Deal[]> {
  const supabase = getSupabaseClient(supabaseUrl, supabaseKey);
  
  const { data, error } = await supabase
    .from("deals")
    .select(`
      *,
      pipeline_stages:stage(name, color),
      contacts:contact_id(first_name, last_name),
      companies:company_id(name)
    `)
    .eq("stage", stageId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching deals by stage:", error);
    return [];
  }

  return (data || []).map((deal: Record<string, unknown>) => ({
    ...deal,
    stage_name: (deal.pipeline_stages as { name: string } | null)?.name || "",
    stage_color: (deal.pipeline_stages as { color: string } | null)?.color || "#6B7280",
    contact_name: (deal.contacts as { first_name: string; last_name: string } | null)
      ? `${(deal.contacts as { first_name: string }).first_name} ${(deal.contacts as { last_name: string }).last_name || ""}`
      : null,
    company_name: (deal.companies as { name: string } | null)?.name || null,
  })) as Deal[];
}
