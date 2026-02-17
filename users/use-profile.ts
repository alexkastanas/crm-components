import { useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
  org_id: string;
  created_at: string;
  updated_at: string;
}

export interface UseProfileReturn {
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  updateProfile: (data: Partial<Profile>) => Promise<void>;
  refresh: () => Promise<void>;
}

export function useProfile(userId?: string): UseProfileReturn {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const fetchProfile = useCallback(async () => {
    if (!userId) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      userId = user.id;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error) throw error;

      setProfile(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch profile");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const updateProfile = useCallback(async (data: Partial<Profile>) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    try {
      setError(null);

      const { error } = await supabase
        .from("profiles")
        .update({
          ...data,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) throw error;

      // Update local state
      setProfile((prev) => prev ? { ...prev, ...data } : null);
    } catch (err) {
      throw err instanceof Error ? err : new Error("Failed to update profile");
    }
  }, []);

  return {
    profile,
    loading,
    error,
    updateProfile,
    refresh: fetchProfile,
  };
}

export interface UseTeamReturn {
  members: Profile[];
  loading: boolean;
  error: string | null;
  isAdmin: boolean;
  currentUserId: string | null;
  inviteMember: (email: string, role: string) => Promise<void>;
  updateMemberRole: (memberId: string, role: string) => Promise<void>;
  removeMember: (memberId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

export function useTeam(): UseTeamReturn {
  const [members, setMembers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [orgId, setOrgId] = useState<string | null>(null);
  const supabase = createClient();

  const fetchTeam = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      setCurrentUserId(user.id);

      // Get current user's profile
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("org_id, role")
        .eq("id", user.id)
        .single();

      if (profileError) throw profileError;

      setOrgId(profileData.org_id);
      setIsAdmin(["owner", "admin"].includes(profileData.role));

      // Fetch all team members
      const { data: membersData, error: membersError } = await supabase
        .from("profiles")
        .select("*")
        .eq("org_id", profileData.org_id)
        .order("created_at", { ascending: true });

      if (membersError) throw membersError;

      setMembers(membersData || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch team");
    } finally {
      setLoading(false);
    }
  }, []);

  const inviteMember = useCallback(async (email: string, role: string) => {
    if (!orgId || !currentUserId) throw new Error("Not authenticated");

    const token = crypto.randomUUID();

    const { error } = await supabase
      .from("invites")
      .insert({
        email,
        role,
        org_id: orgId,
        invited_by: currentUserId,
        token,
      });

    if (error) throw error;

    // TODO: Send invite email
  }, [orgId, currentUserId]);

  const updateMemberRole = useCallback(async (memberId: string, role: string) => {
    const { error } = await supabase
      .from("profiles")
      .update({ role, updated_at: new Date().toISOString() })
      .eq("id", memberId);

    if (error) throw error;

    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, role } : m))
    );
  }, []);

  const removeMember = useCallback(async (memberId: string) => {
    const { error } = await supabase
      .from("profiles")
      .delete()
      .eq("id", memberId);

    if (error) throw error;

    setMembers((prev) => prev.filter((m) => m.id !== memberId));
  }, []);

  return {
    members,
    loading,
    error,
    isAdmin,
    currentUserId,
    inviteMember,
    updateMemberRole,
    removeMember,
    refresh: fetchTeam,
  };
}
