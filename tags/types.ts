// Tag types for the CRM

export interface Tag {
  id: string;
  name: string;
  color: string;
  org_id: string;
  created_at: string;
}

export interface ContactTag {
  contact_id: string;
  tag_id: string;
  created_at: string;
}

// Predefined color options for tags (following Stitch design)
export const TAG_COLORS = [
  { name: 'Teal', value: '#22D3EE' },
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Green', value: '#10B981' },
  { name: 'Yellow', value: '#F59E0B' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Red', value: '#EF4444' },
  { name: 'Pink', value: '#EC4899' },
  { name: 'Purple', value: '#8B5CF6' },
  { name: 'Slate', value: '#64748B' },
];
