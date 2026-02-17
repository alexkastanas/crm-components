"use client";

import { useMemo } from "react";
import { Deal, PipelineStage } from "./types";
import { cn } from "@/lib/utils";
import { 
  DollarSign, 
  Calendar,
  Building2,
  User,
  Edit,
  Trash2
} from "lucide-react";

interface PipelineBoardProps {
  deals: Deal[];
  stages: PipelineStage[];
  searchQuery?: string;
  onViewDeal?: (deal: Deal) => void;
  onEditDeal?: (deal: Deal) => void;
  onDeleteDeal?: (deal: Deal) => void;
  className?: string;
}

export function PipelineBoard({
  deals,
  stages,
  searchQuery = "",
  onViewDeal,
  onEditDeal,
  onDeleteDeal,
  className,
}: PipelineBoardProps) {
  // Filter deals based on search
  const filteredDeals = useMemo(() => {
    if (!searchQuery.trim()) return deals;
    
    const searchLower = searchQuery.toLowerCase();
    return deals.filter((deal) => {
      return (
        deal.name.toLowerCase().includes(searchLower) ||
        deal.company_name?.toLowerCase().includes(searchLower) ||
        deal.contact_name?.toLowerCase().includes(searchLower)
      );
    });
  }, [deals, searchQuery]);

  // Group deals by stage
  const dealsByStage = useMemo(() => {
    const grouped: Record<string, Deal[]> = {};
    
    stages.forEach((stage) => {
      grouped[stage.id] = filteredDeals.filter((deal) => deal.stage === stage.id);
    });
    
    return grouped;
  }, [stages, filteredDeals]);

  // Calculate stage totals
  const getStageTotal = (stageId: string) => {
    return dealsByStage[stageId]?.reduce((sum, deal) => sum + (deal.value || 0), 0) || 0;
  };

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  // Handle card click
  const handleCardClick = (deal: Deal) => {
    if (onViewDeal) {
      onViewDeal(deal);
    }
  };

  // Handle edit
  const handleEdit = (e: React.MouseEvent, deal: Deal) => {
    e.stopPropagation();
    if (onEditDeal) {
      onEditDeal(deal);
    }
  };

  // Handle delete
  const handleDelete = (e: React.MouseEvent, deal: Deal) => {
    e.stopPropagation();
    if (onDeleteDeal) {
      onDeleteDeal(deal);
    }
  };

  return (
    <div className={cn("flex gap-4 overflow-x-auto pb-4", className)}>
      {stages.map((stage) => (
        <div
          key={stage.id}
          className="flex-shrink-0 w-72"
        >
          {/* Stage Header */}
          <div
            className="card p-3 mb-3"
            style={{ borderTop: `3px solid ${stage.color}` }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-sm">{stage.name}</h3>
                <p className="text-xs text-muted-foreground">
                  {dealsByStage[stage.id]?.length || 0} deals
                </p>
              </div>
              <span className="text-sm font-medium">
                {formatCurrency(getStageTotal(stage.id))}
              </span>
            </div>
          </div>

          {/* Deals in Stage */}
          <div className="space-y-3">
            {dealsByStage[stage.id]?.map((deal) => (
              <div
                key={deal.id}
                className="card p-3 hover:shadow-md transition-shadow cursor-pointer group"
                onClick={() => handleCardClick(deal)}
              >
                {/* Deal Name */}
                <h4 className="font-medium text-sm mb-2 line-clamp-2">
                  {deal.name}
                </h4>

                {/* Deal Value */}
                <div className="flex items-center gap-2 text-sm mb-2">
                  <DollarSign className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="font-semibold">{formatCurrency(deal.value || 0)}</span>
                  {deal.probability && (
                    <span className="text-xs text-muted-foreground">
                      ({deal.probability}%)
                    </span>
                  )}
                </div>

                {/* Company/Contact */}
                <div className="space-y-1 text-xs text-muted-foreground">
                  {deal.company_name && (
                    <div className="flex items-center gap-1">
                      <Building2 className="w-3 h-3" />
                      <span className="truncate">{deal.company_name}</span>
                    </div>
                  )}
                  {deal.contact_name && (
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      <span className="truncate">{deal.contact_name}</span>
                    </div>
                  )}
                  {deal.expected_close_date && (
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>Close: {formatDate(deal.expected_close_date)}</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border opacity-0 group-hover:opacity-100 transition-opacity">
                  {onEditDeal && (
                    <button
                      onClick={(e) => handleEdit(e, deal)}
                      className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-foreground"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {onDeleteDeal && (
                    <button
                      onClick={(e) => handleDelete(e, deal)}
                      className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-red-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* Empty State */}
            {(!dealsByStage[stage.id] || dealsByStage[stage.id].length === 0) && (
              <div className="card p-4 text-center text-sm text-muted-foreground">
                No deals in this stage
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
