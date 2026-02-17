import { cn } from '@/lib/utils'
import { LucideIcon, Plus, UserPlus, Building2, DollarSign, FileText } from 'lucide-react'

interface QuickAction {
  id: string
  label: string
  icon: LucideIcon
  onClick: () => void
  color?: 'blue' | 'green' | 'orange' | 'purple'
}

interface QuickActionsWidgetProps {
  actions?: QuickAction[]
  className?: string
}

const defaultActions: QuickAction[] = [
  { id: 'add-contact', label: 'Add Contact', icon: UserPlus, color: 'blue' },
  { id: 'add-company', label: 'Add Company', icon: Building2, color: 'green' },
  { id: 'create-deal', label: 'Create Deal', icon: DollarSign, color: 'orange' },
  { id: 'add-note', label: 'Add Note', icon: FileText, color: 'purple' },
]

export function QuickActionsWidget({ 
  actions = defaultActions,
  className 
}: QuickActionsWidgetProps) {
  return (
    <div className={cn("card", className)}>
      <div className="flex items-center justify-between p-5 border-b border-border">
        <h2 className="font-semibold">Quick Actions</h2>
        <button 
          className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          aria-label="Add new item"
        >
          <Plus className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
      
      <div className="p-4 grid grid-cols-2 gap-3">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={action.onClick}
            className={cn(
              "flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted transition-colors text-left",
              action.color === 'blue' && "hover:border-blue-500/50",
              action.color === 'green' && "hover:border-green-500/50",
              action.color === 'orange' && "hover:border-orange-500/50",
              action.color === 'purple' && "hover:border-purple-500/50"
            )}
          >
            <div className={cn(
              "p-2 rounded-lg",
              action.color === 'blue' && "bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400",
              action.color === 'green' && "bg-green-50 dark:bg-green-950 text-green-600 dark:text-green-400",
              action.color === 'orange' && "bg-orange-50 dark:bg-orange-950 text-orange-600 dark:text-orange-400",
              action.color === 'purple' && "bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400"
            )}>
              <action.icon className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
