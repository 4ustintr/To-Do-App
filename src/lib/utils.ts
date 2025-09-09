import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { BusySlot } from "@/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Utility function để format thời gian
export function formatTimeSlot(start: Date, end: Date): string {
  return `${start.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit'
  })} - ${end.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit'
  })}`
}

// Utility function để kiểm tra overlap thời gian
export function isTimeOverlap(
  start1: Date,
  end1: Date,
  start2: Date,
  end2: Date
): boolean {
  return start1 < end2 && start2 < end1
}

// Utility function để tạo màu ngẫu nhiên cho mỗi member
export function getMemberColor(member: string): string {
  const colors = [
    '#3B82F6', // blue
    '#EF4444', // red
    '#10B981', // green
    '#F59E0B', // yellow
    '#8B5CF6', // purple
    '#06B6D4', // cyan
    '#F97316', // orange
    '#84CC16', // lime
  ]

  let hash = 0
  for (let i = 0; i < member.length; i++) {
    hash = member.charCodeAt(i) + ((hash << 5) - hash)
  }

  return colors[Math.abs(hash) % colors.length]
}

/**
 * Thuật toán tìm kiếm thời gian rảnh chung cho nhóm
 * 
 * @param selectedMembers - Danh sách thành viên được chọn để tìm thời gian rảnh chung
 * @param allBusySlots - Tất cả các lịch bận trong hệ thống
 * @param startOfWeek - Thời điểm bắt đầu của khoảng thời gian cần tìm
 * @param endOfWeek - Thời điểm kết thúc của khoảng thời gian cần tìm
 * @returns Mảng các khoảng thời gian rảnh chung
 */
export function findCommonFreeSlots(
  selectedMembers: string[],
  allBusySlots: BusySlot[],
  startOfWeek: Date,
  endOfWeek: Date
): Array<{ start: Date; end: Date }> {
  // Bước 1: Lọc ra các busySlots chỉ của những selectedMembers
  const relevantBusySlots = allBusySlots.filter(slot =>
    selectedMembers.includes(slot.member) &&
    // Chỉ lấy các slot nằm trong khoảng thời gian quan tâm
    slot.start < endOfWeek && slot.end > startOfWeek
  );

  // Bước 2: Sắp xếp tất cả các slot theo thời gian bắt đầu
  const sortedBusySlots = relevantBusySlots
    .map(slot => ({
      start: new Date(Math.max(slot.start.getTime(), startOfWeek.getTime())),
      end: new Date(Math.min(slot.end.getTime(), endOfWeek.getTime()))
    }))
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  // Bước 3: Gộp các slot bị trùng lặp hoặc nối liền nhau
  const mergedBusySlots = mergeBusySlots(sortedBusySlots);

  // Bước 4: Tìm các khoảng thời gian RẢNH giữa các khoảng BẬN
  const freeSlots: Array<{ start: Date; end: Date }> = [];

  // Kiểm tra khoảng rảnh từ đầu tuần đến busy slot đầu tiên
  if (mergedBusySlots.length === 0) {
    // Nếu không có busy slot nào, toàn bộ tuần đều rảnh
    freeSlots.push({ start: new Date(startOfWeek), end: new Date(endOfWeek) });
  } else {
    // Khoảng rảnh từ đầu tuần đến busy slot đầu tiên
    if (mergedBusySlots[0].start.getTime() > startOfWeek.getTime()) {
      freeSlots.push({
        start: new Date(startOfWeek),
        end: new Date(mergedBusySlots[0].start)
      });
    }

    // Khoảng rảnh giữa các busy slots
    for (let i = 0; i < mergedBusySlots.length - 1; i++) {
      const currentEnd = mergedBusySlots[i].end;
      const nextStart = mergedBusySlots[i + 1].start;

      if (currentEnd.getTime() < nextStart.getTime()) {
        freeSlots.push({
          start: new Date(currentEnd),
          end: new Date(nextStart)
        });
      }
    }

    // Khoảng rảnh từ busy slot cuối cùng đến cuối tuần
    const lastBusySlot = mergedBusySlots[mergedBusySlots.length - 1];
    if (lastBusySlot.end.getTime() < endOfWeek.getTime()) {
      freeSlots.push({
        start: new Date(lastBusySlot.end),
        end: new Date(endOfWeek)
      });
    }
  }

  // Bước 5: Lọc bỏ các khoảng rảnh quá ngắn (< 30 phút) và chỉ giữ giờ hành chính
  return freeSlots
    .filter(slot => {
      const duration = slot.end.getTime() - slot.start.getTime();
      const minimumDuration = 30 * 60 * 1000; // 30 phút
      return duration >= minimumDuration;
    })
    .filter(slot => {
      // Chỉ giữ lại thời gian trong giờ hành chính (8:00 - 22:00)
      return isWorkingHours(slot.start, slot.end);
    })
    .map(slot => ({
      start: adjustToWorkingHours(slot.start),
      end: adjustToWorkingHours(slot.end)
    }))
    .filter(slot => slot.start < slot.end); // Loại bỏ slot không hợp lệ
}

/**
 * Gộp các khoảng thời gian bận trùng lặp hoặc nối liền nhau
 * 
 * @param sortedSlots - Mảng các khoảng thời gian đã được sắp xếp theo thời gian bắt đầu
 * @returns Mảng các khoảng thời gian đã được gộp
 */
function mergeBusySlots(sortedSlots: Array<{ start: Date; end: Date }>): Array<{ start: Date; end: Date }> {
  if (sortedSlots.length === 0) return [];

  const merged: Array<{ start: Date; end: Date }> = [];
  let current = {
    start: new Date(sortedSlots[0].start),
    end: new Date(sortedSlots[0].end)
  };

  for (let i = 1; i < sortedSlots.length; i++) {
    const next = sortedSlots[i];

    // Nếu slot hiện tại và slot tiếp theo trùng lặp hoặc nối liền nhau
    if (current.end >= next.start) {
      // Gộp chúng lại bằng cách mở rộng thời gian kết thúc
      current.end = new Date(Math.max(current.end.getTime(), next.end.getTime()));
    } else {
      // Không trùng lặp, thêm slot hiện tại vào kết quả và chuyển sang slot tiếp theo
      merged.push({
        start: new Date(current.start),
        end: new Date(current.end)
      });
      current = {
        start: new Date(next.start),
        end: new Date(next.end)
      };
    }
  }

  // Thêm slot cuối cùng
  merged.push({
    start: new Date(current.start),
    end: new Date(current.end)
  });

  return merged;
}

/**
 * Kiểm tra xem khoảng thời gian có nằm trong giờ hành chính không
 * 
 * @param start - Thời điểm bắt đầu
 * @param end - Thời điểm kết thúc
 * @returns true nếu nằm trong giờ hành chính (8:00 - 22:00)
 */
function isWorkingHours(start: Date, end: Date): boolean {
  const startHour = start.getHours();
  const endHour = end.getHours();
  const endMinute = end.getMinutes();

  // Giờ hành chính từ 8:00 đến 22:00
  const workingStartHour = 8;
  const workingEndHour = 22;

  // Kiểm tra xem có overlap với giờ hành chính không
  return !(endHour < workingStartHour ||
    (endHour === workingStartHour && endMinute === 0) ||
    startHour >= workingEndHour);
}

/**
 * Điều chỉnh thời gian để nằm trong giờ hành chính
 * 
 * @param time - Thời điểm cần điều chỉnh
 * @returns Thời điểm đã được điều chỉnh
 */
function adjustToWorkingHours(time: Date): Date {
  const adjusted = new Date(time);
  const hour = adjusted.getHours();

  // Nếu trước 8:00, điều chỉnh thành 8:00
  if (hour < 8) {
    adjusted.setHours(8, 0, 0, 0);
  }
  // Nếu sau 22:00, điều chỉnh thành 22:00
  else if (hour >= 22) {
    adjusted.setHours(22, 0, 0, 0);
  }

  return adjusted;
}

/**
 * Tìm thời gian rảnh chung dài nhất trong ngày
 * 
 * @param selectedMembers - Danh sách thành viên được chọn
 * @param allBusySlots - Tất cả các lịch bận
 * @param targetDate - Ngày cần tìm
 * @returns Khoảng thời gian rảnh dài nhất, null nếu không có
 */
export function findLongestFreeSlotInDay(
  selectedMembers: string[],
  allBusySlots: BusySlot[],
  targetDate: Date
): { start: Date; end: Date; duration: number } | null {
  const startOfDay = new Date(targetDate);
  startOfDay.setHours(8, 0, 0, 0); // 8:00 AM

  const endOfDay = new Date(targetDate);
  endOfDay.setHours(22, 0, 0, 0); // 10:00 PM

  const freeSlots = findCommonFreeSlots(selectedMembers, allBusySlots, startOfDay, endOfDay);

  if (freeSlots.length === 0) return null;

  let longestSlot = freeSlots[0];
  let maxDuration = longestSlot.end.getTime() - longestSlot.start.getTime();

  for (const slot of freeSlots) {
    const duration = slot.end.getTime() - slot.start.getTime();
    if (duration > maxDuration) {
      maxDuration = duration;
      longestSlot = slot;
    }
  }

  return {
    start: longestSlot.start,
    end: longestSlot.end,
    duration: maxDuration
  };
}
