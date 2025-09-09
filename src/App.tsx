import { useState } from 'react'
import { ScheduleProvider } from '@/contexts/ScheduleContext'
import { MyScheduleView } from '@/components/MyScheduleView'
import { BusySlotsList } from '@/components/BusySlotsList'
import { FreeTimeView } from '@/components/FreeTimeView'
import { ViewModeSwitcher } from '@/components/ViewModeSwitcher'
import type { ViewMode } from '@/types'

function App() {
  const [currentView, setCurrentView] = useState<ViewMode>('calendar')

  const renderCurrentView = () => {
    switch (currentView) {
      case 'calendar':
        return <MyScheduleView />
      case 'list':
        return <BusySlotsList />
      case 'timeline':
        return <FreeTimeView />
      default:
        return <MyScheduleView />
    }
  }

  return (
    <ScheduleProvider>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-4">
          <header className="mb-6">
            <h1 className="text-4xl font-bold text-center text-primary mb-2">
              TeamUp Scheduler
            </h1>
            <p className="text-center text-muted-foreground mb-4">
              Giải pháp quản lý thời gian cho sinh viên - Tìm thời gian rảnh chung để họp nhóm
            </p>

            <div className="flex justify-center">
              <ViewModeSwitcher
                currentView={currentView}
                onViewChange={setCurrentView}
              />
            </div>
          </header>

          <main className="h-[calc(100vh-280px)]">
            {renderCurrentView()}
          </main>
        </div>
      </div>
    </ScheduleProvider>
  )
}

export default App
