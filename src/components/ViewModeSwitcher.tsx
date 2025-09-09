import { Calendar, Clock, List } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ViewMode } from '@/types'

interface ViewModeSwitcherProps {
  currentView: ViewMode
  onViewChange: (view: ViewMode) => void
}

export function ViewModeSwitcher({ currentView, onViewChange }: ViewModeSwitcherProps) {
  const views = [
    {
      id: 'calendar' as ViewMode,
      name: 'Lịch',
      icon: Calendar,
      description: 'Xem lịch bận theo tuần'
    },
    {
      id: 'list' as ViewMode,
      name: 'Danh sách',
      icon: List,
      description: 'Xem danh sách lịch bận'
    },
    {
      id: 'timeline' as ViewMode,
      name: 'Thời gian rảnh',
      icon: Clock,
      description: 'Tìm thời gian rảnh chung'
    }
  ]

  return (
    <div className="flex space-x-1 p-1 bg-muted rounded-lg">
      {views.map((view) => {
        const Icon = view.icon
        const isActive = currentView === view.id

        return (
          <Button
            key={view.id}
            variant={isActive ? "default" : "ghost"}
            size="sm"
            onClick={() => onViewChange(view.id)}
            className={`flex items-center space-x-2 transition-all ${isActive ? 'shadow-sm' : 'hover:bg-background'
              }`}
            title={view.description}
          >
            <Icon className="h-4 w-4" />
            <span>{view.name}</span>
          </Button>
        )
      })}
    </div>
  )
}
