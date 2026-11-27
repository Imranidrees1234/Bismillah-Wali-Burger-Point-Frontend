import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartLine } from "@/lib/pricing";

interface CartState { lines: CartLine[] }
const initialState: CartState = { lines: [] };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    hydrate: (s, a: PayloadAction<CartLine[]>) => { s.lines = a.payload; },
    addLine: (s, a: PayloadAction<CartLine>) => {
      const existing = s.lines.find((l) => l.key === a.payload.key);
      if (existing) existing.quantity += a.payload.quantity;
      else s.lines.push(a.payload);
    },
    setQuantity: (s, a: PayloadAction<{ key: string; quantity: number }>) => {
      const l = s.lines.find((x) => x.key === a.payload.key);
      if (!l) return;
      if (a.payload.quantity <= 0) s.lines = s.lines.filter((x) => x.key !== a.payload.key);
      else l.quantity = a.payload.quantity;
    },
    removeLine: (s, a: PayloadAction<string>) => { s.lines = s.lines.filter((l) => l.key !== a.payload); },
    clearCart: (s) => { s.lines = []; },
  },
});

export const { hydrate, addLine, setQuantity, removeLine, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
