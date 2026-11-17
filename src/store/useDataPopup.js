import { create } from 'zustand';

export const useDataPopup = create((set) => ({
  isOpen: false,
  popupId: null,
  context: {},
  openPopup: (id, context = {}) => set({ isOpen: true, popupId: id, context }),
  closePopup: () => set({ isOpen: false, popupId: null, context: {} })
}));
