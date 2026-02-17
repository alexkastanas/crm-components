"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { 
  User, 
  Mail, 
  Shield, 
  MoreVertical, 
  Pencil, 
  Trash2, 
  Crown,
  UserCheck,
  Eye
} from "lucide-react";
import { Select } from "@/components/ui/select";

export interface TeamMember {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
  org_id: string;
  created_at: string;
}

interface TeamMemberCardProps {
  member: TeamMember;
  isCurrentUser: boolean;
  isAdmin: boolean;
  onUpdateRole: (memberId: string, newRole: string) => Promise<void>;
  onRemove: (memberId: string) => Promise<void>;
}

const roleConfig = {
  owner: { icon: Crown, color: "text-yellow-500", bg: "bg-yellow-500/10", label: "Owner" },
  admin: { icon: Shield, color: "text-purple-500", bg: "bg-purple-500/10", label: "Admin" },
  member: { icon: UserCheck, color: "text-green-500", bg: "bg-green-500/10", label: "Member" },
  viewer: { icon: Eye, color: "text-gray-500", bg: "bg-gray-500/10", label: "Viewer" },
};

const roleOptions = [
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
  { value: "viewer", label: "Viewer" },
];

export function TeamMemberCard({ member, isCurrentUser, isAdmin, onUpdateRole, onRemove }: TeamMemberCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(false);
  const [selectedRole, setSelectedRole] = useState(member.role);
  const [loading, setLoading] = useState(false);

  const roleInfo = roleConfig[member.role as keyof typeof roleConfig];
  const RoleIcon = roleInfo.icon;

  const handleRoleChange = async () => {
    if (selectedRole === member.role) {
      setEditingRole(false);
      return;
    }

    setLoading(true);
    try {
      await onUpdateRole(member.id, selectedRole);
      setEditingRole(false);
    } catch (error) {
      console.error("Failed to update role:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    if (!confirm(`Are you sure you want to remove ${member.full_name || member.email} from the team?`)) {
      return;
    }

    setLoading(true);
    try {
      await onRemove(member.id);
    } catch (error) {
      console.error("Failed to remove member:", error);
    } finally {
      setLoading(false);
      setMenuOpen(false);
    }
  };

  return (
    <div className="card p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
      {/* Avatar */}
      <div className="relative">
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
          {member.avatar_url ? (
            <img 
              src={member.avatar_url} 
              alt={member.full_name || "Member"} 
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-6 h-6 text-primary" />
          )}
        </div>
        {isCurrentUser && (
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-card" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="font-medium truncate">
            {member.full_name || "Unnamed User"}
          </h4>
          {isCurrentUser && (
            <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full">
              You
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Mail className="w-3 h-3" />
          <span className="truncate">{member.email}</span>
        </div>
      </div>

      {/* Role */}
      <div className="hidden sm:flex items-center gap-2">
        {editingRole && isAdmin && !isCurrentUser ? (
          <div className="flex items-center gap-2">
            <Select
              value={selectedRole}
              onChange={setSelectedRole}
              options={roleOptions}
              className="w-32"
            />
            <button
              onClick={handleRoleChange}
              disabled={loading}
              className="px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90 disabled:opacity-50"
            >
              Save
            </button>
            <button
              onClick={() => {
                setSelectedRole(member.role);
                setEditingRole(false);
              }}
              className="px-3 py-1.5 text-sm border border-border rounded-lg hover:bg-muted"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => isAdmin && !isCurrentUser && setEditingRole(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${roleInfo.bg} ${roleInfo.color} text-sm`}
          >
            <RoleIcon className="w-3.5 h-3.5" />
            {roleInfo.label}
          </button>
        )}
      </div>

      {/* Mobile Role Display */}
      <div className="sm:hidden flex items-center gap-1.5 px-2 py-1 rounded-lg bg-muted text-muted-foreground text-xs">
        <RoleIcon className="w-3 h-3" />
        {roleInfo.label}
      </div>

      {/* Actions Menu */}
      {isAdmin && !isCurrentUser && (
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <MoreVertical className="w-4 h-4 text-muted-foreground" />
          </button>

          {menuOpen && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setMenuOpen(false)} 
              />
              <div className="absolute right-0 top-full mt-1 z-20 bg-card border border-border rounded-lg shadow-lg py-1 min-w-[140px]">
                <button
                  onClick={() => {
                    setEditingRole(true);
                    setMenuOpen(false);
                  }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                  Change Role
                </button>
                <button
                  onClick={handleRemove}
                  disabled={loading}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted transition-colors text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                  Remove
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
