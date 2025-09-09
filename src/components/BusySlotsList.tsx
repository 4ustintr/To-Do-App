import { useState } from 'react'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { Edit2, Trash2, User, Clock } from 'lucide-react'

import { useSchedule } from '@/contexts/ScheduleContext'
import type { BusySlot } from '@/types'
import { getMemberColor, formatTimeSlot } from '@/lib/utils'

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

export function BusySlotsList() {
    const { state, updateBusySlot, deleteBusySlot } = useSchedule()
    const [editingSlot, setEditingSlot] = useState<BusySlot | null>(null)
    const [editForm, setEditForm] = useState({ title: '', member: '' })
    const [filterMember, setFilterMember] = useState<string>('all')
    const [sortBy, setSortBy] = useState<'date' | 'member'>('date')

    // Lọc và sắp xếp busy slots
    const filteredAndSortedSlots = state.busySlots
        .filter(slot => filterMember === 'all' || slot.member === filterMember)
        .sort((a, b) => {
            if (sortBy === 'date') {
                return a.start.getTime() - b.start.getTime()
            } else {
                return a.member.localeCompare(b.member) || a.start.getTime() - b.start.getTime()
            }
        })

    // Nhóm theo ngày nếu sắp xếp theo ngày
    const groupedSlots = sortBy === 'date'
        ? groupSlotsByDate(filteredAndSortedSlots)
        : [{ date: '', slots: filteredAndSortedSlots }]

    const handleEdit = (slot: BusySlot) => {
        setEditingSlot(slot)
        setEditForm({ title: slot.title, member: slot.member })
    }

    const handleDelete = (slotId: string) => {
        if (confirm('Bạn có chắc chắn muốn xóa lịch bận này?')) {
            deleteBusySlot(slotId)
        }
    }

    const handleUpdateSlot = () => {
        if (!editingSlot || !editForm.title || !editForm.member) return

        updateBusySlot({
            ...editingSlot,
            title: editForm.title,
            member: editForm.member
        })

        setEditingSlot(null)
        setEditForm({ title: '', member: '' })
    }

    const handleCloseDialog = () => {
        setEditingSlot(null)
        setEditForm({ title: '', member: '' })
    }

    return (
        <div className="h-full flex flex-col space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold mb-2">Danh Sách Lịch Bận</h2>
                <p className="text-muted-foreground">
                    Quản lý tất cả lịch bận của nhóm
                </p>
            </div>

            {/* Bộ lọc và sắp xếp */}
            <div className="flex flex-wrap gap-4 items-center">
                <div className="flex items-center space-x-2">
                    <Label htmlFor="filter-member">Lọc theo thành viên:</Label>
                    <Select value={filterMember} onValueChange={setFilterMember}>
                        <SelectTrigger className="w-48">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tất cả thành viên</SelectItem>
                            {state.members.map(member => (
                                <SelectItem key={member} value={member}>
                                    {member}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center space-x-2">
                    <Label htmlFor="sort-by">Sắp xếp theo:</Label>
                    <Select value={sortBy} onValueChange={(value: 'date' | 'member') => setSortBy(value)}>
                        <SelectTrigger className="w-32">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="date">Ngày</SelectItem>
                            <SelectItem value="member">Thành viên</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="text-sm text-muted-foreground">
                    Tổng cộng: {filteredAndSortedSlots.length} lịch bận
                </div>
            </div>

            {/* Danh sách */}
            <div className="flex-1 overflow-y-auto space-y-4">
                {filteredAndSortedSlots.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        <p>Không có lịch bận nào</p>
                    </div>
                ) : (
                    groupedSlots.map((group, groupIndex) => (
                        <div key={groupIndex} className="space-y-3">
                            {sortBy === 'date' && group.date && (
                                <h3 className="text-lg font-semibold text-primary border-b pb-2">
                                    {group.date}
                                </h3>
                            )}

                            <div className="grid gap-3">
                                {group.slots.map((slot) => (
                                    <div
                                        key={slot.id}
                                        className="p-4 border rounded-lg hover:shadow-md transition-shadow bg-card"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 space-y-2">
                                                <div className="flex items-center space-x-3">
                                                    <div
                                                        className="w-3 h-3 rounded-full"
                                                        style={{ backgroundColor: getMemberColor(slot.member) }}
                                                    />
                                                    <h4 className="font-semibold text-lg">{slot.title}</h4>
                                                </div>

                                                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                                    <div className="flex items-center space-x-1">
                                                        <User className="h-4 w-4" />
                                                        <span>{slot.member}</span>
                                                    </div>
                                                    <div className="flex items-center space-x-1">
                                                        <Clock className="h-4 w-4" />
                                                        <span>
                                                            {format(slot.start, 'dd/MM/yyyy', { locale: vi })} • {formatTimeSlot(slot.start, slot.end)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex space-x-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleEdit(slot)}
                                                >
                                                    <Edit2 className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleDelete(slot.id)}
                                                    className="text-destructive hover:text-destructive"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Dialog chỉnh sửa */}
            <Dialog open={!!editingSlot} onOpenChange={handleCloseDialog}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Chỉnh Sửa Lịch Bận</DialogTitle>
                        <DialogDescription>
                            {editingSlot && (
                                <>
                                    Thời gian: {format(editingSlot.start, 'dd/MM/yyyy HH:mm')} - {format(editingSlot.end, 'HH:mm')}
                                </>
                            )}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="edit-title" className="text-right">
                                Tiêu đề
                            </Label>
                            <Input
                                id="edit-title"
                                value={editForm.title}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                    setEditForm({ ...editForm, title: e.target.value })}
                                className="col-span-3"
                            />
                        </div>

                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="edit-member" className="text-right">
                                Thành viên
                            </Label>
                            <div className="col-span-3">
                                <Select
                                    value={editForm.member}
                                    onValueChange={(value: string) => setEditForm({ ...editForm, member: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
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
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={handleCloseDialog}>
                            Hủy
                        </Button>
                        <Button
                            onClick={handleUpdateSlot}
                            disabled={!editForm.title || !editForm.member}
                        >
                            Cập Nhật
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

// Helper function để nhóm slots theo ngày
function groupSlotsByDate(slots: BusySlot[]) {
    const grouped: { [date: string]: BusySlot[] } = {}

    slots.forEach(slot => {
        const dateKey = format(slot.start, 'EEEE, dd/MM/yyyy', { locale: vi })
        if (!grouped[dateKey]) {
            grouped[dateKey] = []
        }
        grouped[dateKey].push(slot)
    })

    return Object.entries(grouped).map(([date, slots]) => ({
        date,
        slots
    }))
}

