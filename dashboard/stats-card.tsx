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
  blue: "text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950",
  green: "text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-950",
  orange: "text-orange-600 bg-orange-50 dark:text-orange-400 dark:bg-orange-950",
  red: "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950",
  purple: "text-purple-600 bg-purple-50 dark:text-purple-400 dark:bg-purple-950",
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
              changeType === "positive" && "text-green-600 dark:text-green-400",
              changeType === "negative" && "text-red-600 dark:text-red-400",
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
