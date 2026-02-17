"use client";

import { useState } from "react";
import { DataTable, Column } from "@/components/ui/data-table";
import { TeamMemberCard } from "./team-member-card";
import { User, Search, Filter, Crown, Shield, UserCheck, Eye } from "lucide-react";

export interface TeamMember {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
  org_id: string;
  created_at: string;
}

interface TeamListProps {
  members: TeamMember[];
  currentUserId: string;
  isAdmin: boolean;
  onUpdateRole: (memberId: string, newRole: string) => Promise<void>;
  onRemove: (memberId: string) => Promise<void>;
  onInvite: () => void;
}

const roleConfig = {
  owner: { icon: Crown, color: "text-yellow-500", label: "Owner" },
  admin: { icon: Shield, color: "text-purple-500", label: "Admin" },
  member: { icon: UserCheck, color: "text-green-500", label: "Member" },
  viewer: { icon: Eye, color: "text-gray-500", label: "Viewer" },
};

export function TeamList({ members, currentUserId, isAdmin, onUpdateRole, onRemove, onInvite }: TeamListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  // Filter members
  const filteredMembers = members.filter((member) => {
    const matchesSearch = 
      member.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || member.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // Stats
  const stats = {
    total: members.length,
    admins: members.filter((m) => m.role === "admin").length,
    members: members.filter((m) => m.role === "member").length,
    viewers: members.filter((m) => m.role === "viewer").length,
  };

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-sm text-muted-foreground">Total Members</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-lg">
              <Shield className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.admins}</p>
              <p className="text-sm text-muted-foreground">Admins</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-500/10 rounded-lg">
              <UserCheck className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.members}</p>
              <p className="text-sm text-muted-foreground">Members</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-500/10 rounded-lg">
              <Eye className="w-5 h-5 text-gray-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.viewers}</p>
              <p className="text-sm text-muted-foreground">Viewers</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search members..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full sm:w-64 rounded-lg border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="pl-10 pr-8 py-2 rounded-lg border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none cursor-pointer"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admins</option>
              <option value="member">Members</option>
              <option value="viewer">Viewers</option>
            </select>
          </div>
        </div>

        {isAdmin && (
          <button
            onClick={onInvite}
            className="btn-primary flex items-center gap-2 whitespace-nowrap"
          >
            <User className="w-4 h-4" />
            Invite Member
          </button>
        )}
      </div>

      {/* Members List */}
      {filteredMembers.length === 0 ? (
        <div className="card p-8 text-center">
          <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-medium text-lg mb-2">No members found</h3>
          <p className="text-muted-foreground">
            {searchTerm || roleFilter !== "all"
              ? "Try adjusting your search or filters"
              : "Invite team members to collaborate"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMembers.map((member) => (
            <TeamMemberCard
              key={member.id}
              member={member}
              isCurrentUser={member.id === currentUserId}
              isAdmin={isAdmin}
              onUpdateRole={onUpdateRole}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
}
