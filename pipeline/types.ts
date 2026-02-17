// Deal type
export interface Deal {
  id: string;
  name: string;
  value: number;
  stage: string;
  stage_name?: string;
  stage_color?: string;
  contact_id: string | null;
  contact_name?: string;
  company_id: string | null;
  company_name?: string;
  expected_close_date: string | null;
  probability: number | null;
  description: string | null;
  org_id: string;
  created_at: string;
  updated_at: string;
}

// Pipeline stage type
export interface PipelineStage {
  id: string;
  name: string;
  order: number;
  color: string;
  org_id: string;
  created_at: string;
  updated_at: string;
}

// Deal form data type
export interface DealFormData {
  name: string;
  value: number;
  stage: string;
  contact_id: string | null;
  company_id: string | null;
  expected_close_date: string;
  probability: number;
  description: string;
}

// Deal with stage info
export interface DealWithStage extends Deal {
  stage_info?: PipelineStage;
}
