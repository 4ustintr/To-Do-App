import { useState } from 'react'
import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { vi } from 'date-fns/locale'
import 'react-big-calendar/lib/css/react-big-calendar.css'

import { useSchedule } from '@/contexts/ScheduleContext'
import type { BusySlot } from '@/types'
import { getMemberColor } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// Cấu hình localizer cho react-big-calendar với date-fns
const locales = {
  'vi': vi,
}

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
})

// Interface cho dialog state
interface DialogState {
  isOpen: boolean
  start?: Date
  end?: Date
}

// Interface cho form data
interface FormData {
  title: string
  member: string
}

export function MyScheduleView() {
  const { state, addBusySlot, addMember } = useSchedule()
  const [dialogState, setDialogState] = useState<DialogState>({ isOpen: false })
  const [formData, setFormData] = useState<FormData>({ title: '', member: '' })
  const [newMemberName, setNewMemberName] = useState('')

  // Chuyển đổi BusySlot thành format của react-big-calendar
  const events = state.busySlots.map((slot) => ({
    id: slot.id,
    title: `${slot.member}: ${slot.title}`,
    start: slot.start,
    end: slot.end,
    resource: slot,
  }))

  // Xử lý khi người dùng chọn một khoảng thời gian trên lịch
  const handleSelectSlot = ({ start, end }: { start: Date; end: Date }) => {
    setDialogState({ isOpen: true, start, end })
    setFormData({ title: '', member: '' })
  }

  // Xử lý khi người dùng submit form
  const handleSubmit = () => {
    if (!dialogState.start || !dialogState.end || !formData.title || !formData.member) {
      return
    }

    addBusySlot({
      member: formData.member,
      title: formData.title,
      start: dialogState.start,
      end: dialogState.end,
    })

    // Đóng dialog và reset form
    setDialogState({ isOpen: false })
    setFormData({ title: '', member: '' })
  }

  // Xử lý thêm member mới
  const handleAddMember = () => {
    if (newMemberName.trim()) {
      addMember(newMemberName.trim())
      setFormData({ ...formData, member: newMemberName.trim() })
      setNewMemberName('')
    }
  }

  // Đóng dialog
  const handleCloseDialog = () => {
    setDialogState({ isOpen: false })
    setFormData({ title: '', member: '' })
  }

  // Custom event style
  const eventStyleGetter = (event: { resource: BusySlot }) => {
    const busySlot = event.resource
    const backgroundColor = getMemberColor(busySlot.member)

    return {
      style: {
        backgroundColor,
        borderRadius: '5px',
        opacity: 0.8,
        color: 'white',
        border: '0px',
        display: 'block'
      }
    }
  }

  return (
    <div className="h-full flex flex-col">
      <div className="mb-4">
        <h2 className="text-2xl font-bold mb-2">Lịch Bận Của Nhóm</h2>
        <p className="text-muted-foreground">
          Click và kéo trên lịch để thêm thời gian bận mới
        </p>
      </div>

      <div className="flex-1 min-h-[600px]">
        <Calendar
          localizer={localizer}
          events={events}
          defaultView="week"
          views={['week']}
          startAccessor="start"
          endAccessor="end"
          titleAccessor="title"
          onSelectSlot={handleSelectSlot}
          selectable
          popup
          eventPropGetter={eventStyleGetter}
          style={{ height: '100%' }}
          messages={{
            week: 'Tuần',
            today: 'Hôm nay',
            previous: 'Trước',
            next: 'Sau',
            noEventsInRange: 'Không có sự kiện nào trong khoảng thời gian này',
          }}
          formats={{
            timeGutterFormat: 'HH:mm',
            eventTimeRangeFormat: ({ start, end }: { start: Date; end: Date }) =>
              `${format(start, 'HH:mm')} - ${format(end, 'HH:mm')}`,
            agendaTimeRangeFormat: ({ start, end }: { start: Date; end: Date }) =>
              `${format(start, 'HH:mm')} - ${format(end, 'HH:mm')}`,
          }}
        />
      </div>

      {/* Dialog để thêm busy slot mới */}
      <Dialog open={dialogState.isOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Thêm Lịch Bận Mới</DialogTitle>
            <DialogDescription>
              {dialogState.start && dialogState.end && (
                <>
                  Thời gian: {format(dialogState.start, 'dd/MM/yyyy HH:mm')} - {format(dialogState.end, 'HH:mm')}
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Tiêu đề
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Ví dụ: Học nhóm môn AI"
                className="col-span-3"
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="member" className="text-right">
                Thành viên
              </Label>
              <div className="col-span-3">
                <Select value={formData.member} onValueChange={(value: string) => setFormData({ ...formData, member: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn thành viên" />
                  </SelectTrigger>
                  <SelectContent>
                    {state.members.map((member) => (
                      <SelectItem key={member} value={member}>
                        {member}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Thêm thành viên mới */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="newMember" className="text-right">
                Thành viên mới
              </Label>
              <div className="col-span-3 flex gap-2">
                <Input
                  id="newMember"
                  value={newMemberName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewMemberName(e.target.value)}
                  placeholder="Tên thành viên mới"
                  className="flex-1"
                />
                <Button type="button" onClick={handleAddMember} size="sm">
                  Thêm
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleCloseDialog}>
              Hủy
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={!formData.title || !formData.member}
            >
              Thêm Lịch Bận
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
