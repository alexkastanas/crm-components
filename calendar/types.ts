export type EventType = 'meeting' | 'call' | 'deadline' | 'reminder' | 'other';

export interface EventAttendee {
  id?: string;
  name: string;
  email: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  start_time: string;
  end_time?: string;
  location?: string;
  attendees: EventAttendee[];
  event_type: EventType;
  entity_type?: string;
  entity_id?: string;
  org_id: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export type CalendarView = 'month' | 'week' | 'day';

export interface CreateEventInput {
  title: string;
  description?: string;
  start_time: string;
  end_time?: string;
  location?: string;
  attendees?: EventAttendee[];
  event_type?: EventType;
  entity_type?: string;
  entity_id?: string;
}

export interface UpdateEventInput extends Partial<CreateEventInput> {
  id: string;
}
