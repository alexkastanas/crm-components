// ============================================
// Users Module Type Definitions
// ============================================

export type UserRole = "owner" | "admin" | "member" | "viewer";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  org_id: string;
  created_at: string;
  updated_at: string;
}

export interface Organization {
  id: string;
  name: string;
  created_at: string;
}

export interface Invite {
  id: string;
  email: string;
  role: UserRole;
  org_id: string;
  invited_by: string;
  token: string;
  expires_at: string;
  created_at: string;
  accepted_at: string | null;
}

// ============================================
// API Response Types
// ============================================

export interface UpdateProfilePayload {
  full_name?: string;
  avatar_url?: string;
}

export interface CreateInvitePayload {
  email: string;
  role: UserRole;
}

export interface UpdateMemberRolePayload {
  memberId: string;
  role: UserRole;
}

// ============================================
// Component Props Types
// ============================================

export interface ProfileFormProps {
  profile: {
    full_name: string;
    email: string;
    avatar_url: string;
    role: string;
    org_id: string;
  };
  onUpdate: (data: UpdateProfilePayload) => Promise<void>;
  isOwnProfile?: boolean;
  organization?: {
    id: string;
    name: string;
  };
}

export interface TeamMemberCardProps {
  member: Profile;
  isCurrentUser: boolean;
  isAdmin: boolean;
  onUpdateRole: (memberId: string, newRole: UserRole) => Promise<void>;
  onRemove: (memberId: string) => Promise<void>;
}

export interface TeamListProps {
  members: Profile[];
  currentUserId: string;
  isAdmin: boolean;
  onUpdateRole: (memberId: string, newRole: UserRole) => Promise<void>;
  onRemove: (memberId: string) => Promise<void>;
  onInvite: () => void;
}

export interface InviteUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInvite: (data: CreateInvitePayload) => Promise<void>;
  organizationId: string;
}

// ============================================
// Utility Types
// ============================================

export type RolePermissions = {
  [K in UserRole]: {
    canManageTeam: boolean;
    canEditSettings: boolean;
    canDeleteData: boolean;
    canInviteUsers: boolean;
    canRemoveUsers: boolean;
    canChangeRoles: boolean;
  };
};

export const ROLE_PERMISSIONS: RolePermissions = {
  owner: {
    canManageTeam: true,
    canEditSettings: true,
    canDeleteData: true,
    canInviteUsers: true,
    canRemoveUsers: true,
    canChangeRoles: true,
  },
  admin: {
    canManageTeam: true,
    canEditSettings: true,
    canDeleteData: true,
    canInviteUsers: true,
    canRemoveUsers: true,
    canChangeRoles: false,
  },
  member: {
    canManageTeam: false,
    canEditSettings: false,
    canDeleteData: false,
    canInviteUsers: false,
    canRemoveUsers: false,
    canChangeRoles: false,
  },
  viewer: {
    canManageTeam: false,
    canEditSettings: false,
    canDeleteData: false,
    canInviteUsers: false,
    canRemoveUsers: false,
    canChangeRoles: false,
  },
};
