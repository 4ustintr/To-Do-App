// Một khoảng thời gian bận của một thành viên
export interface BusySlot {
    id: string;
    member: string;
    title: string;
    start: Date;
    end: Date;
}

// Dữ liệu chính của ứng dụng
export interface AppData {
    members: string[];
    busySlots: BusySlot[];
}

// Khoảng thời gian rảnh tìm được
export interface FreeTimeSlot {
    start: Date;
    end: Date;
    availableMembers: string[];
}

// Kiểu dữ liệu cho các chế độ xem
export type ViewMode = 'calendar' | 'list' | 'timeline';

// Dữ liệu lưu trữ trong localStorage
export interface StorageData {
    members: string[];
    busySlots: BusySlot[];
    lastUpdated: string;
}

// Các action cho useReducer
export type AppAction =
    | { type: 'ADD_MEMBER'; payload: string }
    | { type: 'REMOVE_MEMBER'; payload: string }
    | { type: 'ADD_BUSY_SLOT'; payload: Omit<BusySlot, 'id'> }
    | { type: 'UPDATE_BUSY_SLOT'; payload: BusySlot }
    | { type: 'DELETE_BUSY_SLOT'; payload: string }
    | { type: 'LOAD_DATA'; payload: AppData }
    | { type: 'CLEAR_ALL' };
