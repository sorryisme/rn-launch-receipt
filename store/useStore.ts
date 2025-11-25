import dayjs from 'dayjs';
import {Asset} from 'expo-media-library';
import {create} from 'zustand';

interface DateStoreState {
  date: string;
  setDate: (date: string) => void;
  currentMonth: string;
  setCurrentMonth: (month: string) => void;
}

export const useDateStore = create<DateStoreState>(set => ({
  date: '',
  setDate: date => set({date}),
  currentMonth: dayjs().format('YYYY-MM'),
  setCurrentMonth: month => set({currentMonth: month}),
}));

interface BottomDrawerState {
  isShow: boolean;
  setIsShow: (isShow: boolean) => void;
}

export const useBottomDrawerStore = create<BottomDrawerState>(set => ({
  isShow: false,
  setIsShow: isShow => set({isShow}),
}));

interface SelectionState {
  selectedStoreName: string;
  selectedAmount: string;
  showSelectionUI: boolean;
  options: {storeNames: string[]; amounts: string[]};
  setSelectedStoreName: (storeName: string) => void;
  setSelectedAmount: (amount: string) => void;
  setShowSelectionUI: (show: boolean) => void;
  setOptions: (options: {storeNames: string[]; amounts: string[]}) => void;
}

export const useSelectionStore = create<SelectionState>(set => ({
  selectedStoreName: '',
  selectedAmount: '',
  showSelectionUI: false,
  options: {storeNames: [], amounts: []},
  setSelectedStoreName: (storeName: string) => set({selectedStoreName: storeName}),
  setSelectedAmount: (amount: string) => set({selectedAmount: amount}),
  setShowSelectionUI: (show: boolean) => set({showSelectionUI: show}),
  setOptions: (options: {storeNames: string[]; amounts: string[]}) => set({options}),
}));

interface CameraState {
  storeUrl: string;
  setStoreUrl: (storeUrl: string) => void;
}

export const useCameraStore = create<CameraState>(set => ({
  storeUrl: '',
  setStoreUrl: (storeUrl: string) => set({storeUrl}),
}));

export interface MarkedDates {
  [key: string]: {
    id: number;
    marked: boolean;
    store_name: string;
    payment_amount: string;
    image_path: string;
  };
}

interface MarkedDatesState {
  markedDates: MarkedDates;
  setMarkedDates: (markedDates: MarkedDates) => void;
}

export const useMarkedDatesStore = create<MarkedDatesState>(set => ({
  markedDates: {},
  setMarkedDates: (markedDates: MarkedDates) => set({markedDates}),
}));
