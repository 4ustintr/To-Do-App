import { createContext, useContext, useReducer, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { AppData, AppAction, BusySlot, StorageData } from '@/types';

// Khởi tạo state rỗng
const initialState: AppData = {
    members: [],
    busySlots: []
};

// Reducer để quản lý state
function scheduleReducer(state: AppData, action: AppAction): AppData {
    switch (action.type) {
        case 'ADD_MEMBER':
            if (state.members.includes(action.payload)) {
                return state; // Không thêm nếu đã tồn tại
            }
            return {
                ...state,
                members: [...state.members, action.payload]
            };

        case 'REMOVE_MEMBER':
            return {
                ...state,
                members: state.members.filter(member => member !== action.payload),
                busySlots: state.busySlots.filter(slot => slot.member !== action.payload)
            };

        case 'ADD_BUSY_SLOT':
            const newSlot: BusySlot = {
                ...action.payload,
                id: crypto.randomUUID()
            };
            return {
                ...state,
                busySlots: [...state.busySlots, newSlot]
            };

        case 'UPDATE_BUSY_SLOT':
            return {
                ...state,
                busySlots: state.busySlots.map(slot =>
                    slot.id === action.payload.id ? action.payload : slot
                )
            };

        case 'DELETE_BUSY_SLOT':
            return {
                ...state,
                busySlots: state.busySlots.filter(slot => slot.id !== action.payload)
            };

        case 'LOAD_DATA':
            return action.payload;

        case 'CLEAR_ALL':
            return initialState;

        default:
            return state;
    }
}

// Interface cho Context value
interface ScheduleContextValue {
    state: AppData;
    addMember: (name: string) => void;
    removeMember: (name: string) => void;
    addBusySlot: (slot: Omit<BusySlot, 'id'>) => void;
    updateBusySlot: (slot: BusySlot) => void;
    deleteBusySlot: (id: string) => void;
    clearAll: () => void;
}

// Tạo Context
const ScheduleContext = createContext<ScheduleContextValue | null>(null);

// Hàm để đọc dữ liệu từ localStorage
function loadFromStorage(): AppData {
    try {
        const saved = localStorage.getItem('teamup-scheduler-data');
        if (saved) {
            const parsed: StorageData = JSON.parse(saved);
            // Chuyển đổi string dates thành Date objects
            const busySlots = parsed.busySlots.map(slot => ({
                ...slot,
                start: new Date(slot.start),
                end: new Date(slot.end)
            }));
            return {
                members: parsed.members,
                busySlots
            };
        }
    } catch (error) {
        console.error('Error loading data from localStorage:', error);
    }
    return initialState;
}

// Hàm để lưu dữ liệu vào localStorage
function saveToStorage(data: AppData): void {
    try {
        const storageData: StorageData = {
            members: data.members,
            busySlots: data.busySlots,
            lastUpdated: new Date().toISOString()
        };
        localStorage.setItem('teamup-scheduler-data', JSON.stringify(storageData));
    } catch (error) {
        console.error('Error saving data to localStorage:', error);
    }
}

// Provider component
interface ScheduleProviderProps {
    children: ReactNode;
}

export function ScheduleProvider({ children }: ScheduleProviderProps) {
    // Khởi tạo state từ localStorage
    const [state, dispatch] = useReducer(scheduleReducer, initialState, loadFromStorage);

    // Tự động lưu vào localStorage khi state thay đổi
    useEffect(() => {
        saveToStorage(state);
    }, [state]);

    // Action creators
    const addMember = (name: string) => {
        dispatch({ type: 'ADD_MEMBER', payload: name.trim() });
    };

    const removeMember = (name: string) => {
        dispatch({ type: 'REMOVE_MEMBER', payload: name });
    };

    const addBusySlot = (slot: Omit<BusySlot, 'id'>) => {
        dispatch({ type: 'ADD_BUSY_SLOT', payload: slot });
    };

    const updateBusySlot = (slot: BusySlot) => {
        dispatch({ type: 'UPDATE_BUSY_SLOT', payload: slot });
    };

    const deleteBusySlot = (id: string) => {
        dispatch({ type: 'DELETE_BUSY_SLOT', payload: id });
    };

    const clearAll = () => {
        dispatch({ type: 'CLEAR_ALL' });
    };

    const value: ScheduleContextValue = {
        state,
        addMember,
        removeMember,
        addBusySlot,
        updateBusySlot,
        deleteBusySlot,
        clearAll
    };

    return (
        <ScheduleContext.Provider value={value}>
            {children}
        </ScheduleContext.Provider>
    );
}

// Custom hook để sử dụng context
export function useSchedule(): ScheduleContextValue {
    const context = useContext(ScheduleContext);
    if (!context) {
        throw new Error('useSchedule must be used within a ScheduleProvider');
    }
    return context;
}
