import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Address } from "../types/domain";
import { makeId } from "../lib/id";
import { MOCK_ADDRESSES } from "../data/mockSeed";

interface AddressState {
  addresses: Address[];
  addAddress: (address: Omit<Address, "id">) => string;
  updateAddress: (id: string, address: Omit<Address, "id">) => void;
  removeAddress: (id: string) => void;
  setDefault: (id: string) => void;
  getDefault: () => Address | undefined;
}

export const useAddressStore = create<AddressState>()(
  persist(
    (set, get) => ({
      addresses: MOCK_ADDRESSES,

      addAddress: (address) => {
        const id = makeId("addr");
        const makeDefault = address.isDefault || get().addresses.length === 0;
        set({
          addresses: [
            ...get().addresses.map((a) => (makeDefault ? { ...a, isDefault: false } : a)),
            { ...address, id, isDefault: makeDefault },
          ],
        });
        return id;
      },

      updateAddress: (id, address) =>
        set({
          addresses: get().addresses.map((a) => (a.id === id ? { ...address, id } : a)),
        }),

      removeAddress: (id) => set({ addresses: get().addresses.filter((a) => a.id !== id) }),

      setDefault: (id) =>
        set({ addresses: get().addresses.map((a) => ({ ...a, isDefault: a.id === id })) }),

      getDefault: () => get().addresses.find((a) => a.isDefault) ?? get().addresses[0],
    }),
    { name: "qarrib.addresses" }
  )
);
