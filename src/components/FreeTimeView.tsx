import { useState, useMemo } from 'react'
import { startOfWeek, endOfWeek, addDays, format } from 'date-fns'
import { vi } from 'date-fns/locale'

import { useSchedule } from '@/contexts/ScheduleContext'
import { findCommonFreeSlots, findLongestFreeSlotInDay, formatTimeSlot } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

export function FreeTimeView() {
  const { state } = useSchedule()
  const [selectedMembers, setSelectedMembers] = useState<string[]>([])
  const [currentWeek, setCurrentWeek] = useState(new Date())

  // Tính toán ngày bắt đầu và kết thúc tuần
  const weekStart = useMemo(() =>
    startOfWeek(currentWeek, { weekStartsOn: 1 }), [currentWeek]
  )
  const weekEnd = useMemo(() =>
    endOfWeek(currentWeek, { weekStartsOn: 1 }), [currentWeek]
  )

  // Tìm thời gian rảnh chung cho tuần
  const freeSlots = useMemo(() => {
    if (selectedMembers.length === 0) return []
    return findCommonFreeSlots(selectedMembers, state.busySlots, weekStart, weekEnd)
  }, [selectedMembers, state.busySlots, weekStart, weekEnd])

  // Tìm thời gian rảnh theo từng ngày
  const dailyFreeSlots = useMemo(() => {
    if (selectedMembers.length === 0) return []

    const days = []
    for (let i = 0; i < 7; i++) {
      const day = addDays(weekStart, i)
      const longestSlot = findLongestFreeSlotInDay(selectedMembers, state.busySlots, day)
      days.push({
        date: day,
        longestSlot
      })
    }
    return days
  }, [selectedMembers, state.busySlots, weekStart])

  // Xử lý chọn/bỏ chọn thành viên
  const toggleMember = (member: string) => {
    setSelectedMembers(prev =>
      prev.includes(member)
        ? prev.filter(m => m !== member)
        : [...prev, member]
    )
  }

  // Chuyển tuần
  const goToPreviousWeek = () => {
    setCurrentWeek(prev => addDays(prev, -7))
  }

  const goToNextWeek = () => {
    setCurrentWeek(prev => addDays(prev, 7))
  }

  const goToCurrentWeek = () => {
    setCurrentWeek(new Date())
  }

  // Format thời gian ngắn gọn
  const formatDuration = (duration: number) => {
    const hours = Math.floor(duration / (1000 * 60 * 60))
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
  }

  return (
    <div className="h-full flex flex-col space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold mb-2">Tìm Thời Gian Rảnh Chung</h2>
        <p className="text-muted-foreground">
          Chọn thành viên để tìm thời gian rảnh chung của nhóm
        </p>
      </div>

      {/* Chọn thành viên */}
      <div className="space-y-4">
        <Label className="text-base font-medium">Chọn thành viên</Label>
        <div className="flex flex-wrap gap-2">
          {state.members.map((member) => (
            <Button
              key={member}
              variant={selectedMembers.includes(member) ? "default" : "outline"}
              size="sm"
              onClick={() => toggleMember(member)}
              className="transition-colors"
            >
              {member}
            </Button>
          ))}
        </div>
        {selectedMembers.length > 0 && (
          <p className="text-sm text-muted-foreground">
            Đã chọn: {selectedMembers.join(', ')}
          </p>
        )}
      </div>

      {/* Điều hướng tuần */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={goToPreviousWeek}>
          ← Tuần trước
        </Button>
        <div className="text-center">
          <h3 className="text-lg font-semibold">
            Tuần {format(weekStart, 'dd/MM', { locale: vi })} - {format(weekEnd, 'dd/MM/yyyy', { locale: vi })}
          </h3>
          <Button variant="ghost" size="sm" onClick={goToCurrentWeek}>
            Về tuần hiện tại
          </Button>
        </div>
        <Button variant="outline" onClick={goToNextWeek}>
          Tuần sau →
        </Button>
      </div>

      {selectedMembers.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <p>Vui lòng chọn ít nhất một thành viên để tìm thời gian rảnh chung</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
          {/* Thời gian rảnh trong tuần */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Thời Gian Rảnh Trong Tuần</h3>
            {freeSlots.length === 0 ? (
              <p className="text-muted-foreground">Không có thời gian rảnh chung nào</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {freeSlots.map((slot, index) => (
                  <div
                    key={index}
                    className="p-3 border rounded-lg bg-green-50 border-green-200"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-green-800">
                          {format(slot.start, 'EEEE, dd/MM', { locale: vi })}
                        </p>
                        <p className="text-green-600">
                          {formatTimeSlot(slot.start, slot.end)}
                        </p>
                      </div>
                      <span className="text-sm bg-green-100 text-green-700 px-2 py-1 rounded">
                        {formatDuration(slot.end.getTime() - slot.start.getTime())}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tổng quan theo ngày */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Thời Gian Rảnh Dài Nhất Mỗi Ngày</h3>
            <div className="space-y-2">
              {dailyFreeSlots.map((day, index) => (
                <div
                  key={index}
                  className={`p-3 border rounded-lg ${day.longestSlot
                    ? 'bg-blue-50 border-blue-200'
                    : 'bg-gray-50 border-gray-200'
                    }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">
                        {format(day.date, 'EEEE, dd/MM', { locale: vi })}
                      </p>
                      {day.longestSlot ? (
                        <p className="text-sm text-blue-600">
                          {formatTimeSlot(day.longestSlot.start, day.longestSlot.end)}
                        </p>
                      ) : (
                        <p className="text-sm text-gray-500">Không có thời gian rảnh</p>
                      )}
                    </div>
                    {day.longestSlot && (
                      <span className="text-sm bg-blue-100 text-blue-700 px-2 py-1 rounded">
                        {formatDuration(day.longestSlot.duration)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
