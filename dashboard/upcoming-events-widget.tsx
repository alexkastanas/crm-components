import { cn } from '@/lib/utils'
import { Calendar, Clock, Video, Phone, Users } from 'lucide-react'

interface UpcomingEvent {
  id: string
  title: string
  time: string
  type: 'call' | 'meeting' | 'demo' | 'event'
  duration?: string
}

interface UpcomingEventsWidgetProps {
  events?: UpcomingEvent[]
  className?: string
}

const defaultEvents: UpcomingEvent[] = [
  { id: '1', title: 'Call with Acme Corp', time: '2:00 PM', type: 'call', duration: '30 min' },
  { id: '2', title: 'Team meeting', time: '4:30 PM', type: 'meeting', duration: '1 hour' },
  { id: '3', title: 'Product demo - TechStart', time: 'Tomorrow 10:00 AM', type: 'demo', duration: '45 min' },
  { id: '4', title: 'Q1 Planning', time: 'Feb 20, 2:00 PM', type: 'event', duration: '2 hours' },
]

const getEventIcon = (type: string) => {
  switch (type) {
    case 'call': return Phone
    case 'meeting': return Users
    case 'demo': return Video
    default: return Calendar
  }
}

const getEventColor = (type: string) => {
  switch (type) {
    case 'call': return 'blue'
    case 'meeting': return 'green'
    case 'demo': return 'orange'
    default: return 'purple'
  }
}

const colorMap = {
  blue: "bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400",
  green: "bg-green-50 dark:bg-green-950 text-green-600 dark:text-green-400",
  orange: "bg-orange-50 dark:bg-orange-950 text-orange-600 dark:text-orange-400",
  purple: "bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400",
}

export function UpcomingEventsWidget({ 
  events = defaultEvents,
  className 
}: UpcomingEventsWidgetProps) {
  return (
    <div className={cn("card", className)}>
      <div className="flex items-center justify-between p-5 border-b border-border">
        <h2 className="font-semibold">Upcoming Events</h2>
        <Calendar className="w-4 h-4 text-muted-foreground" />
      </div>
      
      <div className="divide-y divide-border">
        {events.map((event) => {
          const Icon = getEventIcon(event.type)
          const color = getEventColor(event.type)
          
          return (
            <div key={event.id} className="flex items-start gap-3 p-4">
              <div className={cn(
                "p-2 rounded-lg",
                colorMap[color as keyof typeof colorMap]
              )}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{event.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Clock className="w-3 h-3 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">{event.time}</p>
                  {event.duration && (
                    <>
                      <span className="text-muted-foreground">•</span>
                      <p className="text-xs text-muted-foreground">{event.duration}</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
