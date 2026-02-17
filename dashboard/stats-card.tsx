import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  iconColor?: "blue" | "green" | "orange" | "red" | "purple";
}

const colorMap = {
  blue: "text-accent-blue bg-accent-blue/10",
  green: "text-accent-green bg-accent-green/10",
  orange: "text-accent-orange bg-accent-orange/10",
  red: "text-accent-red bg-accent-red/10",
  purple: "text-accent-purple bg-accent-purple/10",
};

export function StatsCard({ 
  title, 
  value, 
  change, 
  changeType = "neutral",
  icon: Icon,
  iconColor = "blue"
}: StatsCardProps) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {change && (
            <p className={cn(
              "text-xs font-medium mt-2",
              changeType === "positive" && "text-accent-green",
              changeType === "negative" && "text-accent-red",
              changeType === "neutral" && "text-muted-foreground"
            )}>
              {changeType === "positive" && "↑"}
              {changeType === "negative" && "↓"}
              {change}
            </p>
          )}
        </div>
        <div className={cn("p-3 rounded-lg", colorMap[iconColor])}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
