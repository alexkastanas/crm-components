import { useState, useEffect, useCallback } from 'react';
import { Tag } from './types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SupabaseClient = any;

export function useTags(supabase: SupabaseClient) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTags = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('tags')
        .select('*')
        .order('name');

      if (fetchError) throw fetchError;
      setTags(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch tags');
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  const createTag = async (name: string, color: string) => {
    const { data, error } = await supabase
      .from('tags')
      .insert({ name, color })
      .select()
      .single();

    if (error) throw error;
    setTags((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
    return data;
  };

  const updateTag = async (id: string, updates: { name?: string; color?: string }) => {
    const { data, error } = await supabase
      .from('tags')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    setTags((prev) =>
      prev.map((tag) => (tag.id === id ? data : tag)).sort((a, b) => a.name.localeCompare(b.name))
    );
    return data;
  };

  const deleteTag = async (id: string) => {
    const { error } = await supabase.from('tags').delete().eq('id', id);
    if (error) throw error;
    setTags((prev) => prev.filter((tag) => tag.id !== id));
  };

  return {
    tags,
    loading,
    error,
    refetch: fetchTags,
    createTag,
    updateTag,
    deleteTag,
  };
}

export function useContactTags(supabase: SupabaseClient, contactId: string) {
  const [contactTags, setContactTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchContactTags = useCallback(async () => {
    if (!contactId) return;
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('contact_tags')
        .select('tag_id, tags(id, name, color, org_id, created_at)')
        .eq('contact_id', contactId);

      if (error) throw error;
      setContactTags(data?.map((item: { tags: Tag }) => item.tags).flat() || []);
    } catch (err) {
      console.error('Failed to fetch contact tags:', err);
    } finally {
      setLoading(false);
    }
  }, [contactId, supabase]);

  useEffect(() => {
    fetchContactTags();
  }, [fetchContactTags]);

  const addTagToContact = async (tagId: string) => {
    const { error } = await supabase
      .from('contact_tags')
      .insert({ contact_id: contactId, tag_id: tagId });

    if (error) throw error;
    await fetchContactTags();
  };

  const removeTagFromContact = async (tagId: string) => {
    const { error } = await supabase
      .from('contact_tags')
      .delete()
      .eq('contact_id', contactId)
      .eq('tag_id', tagId);

    if (error) throw error;
    setContactTags((prev) => prev.filter((tag) => tag.id !== tagId));
  };

  return {
    contactTags,
    loading,
    refetch: fetchContactTags,
    addTagToContact,
    removeTagFromContact,
  };
}
