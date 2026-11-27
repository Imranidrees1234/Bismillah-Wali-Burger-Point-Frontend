import { configureStore } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux";
import { useEffect, useState, type ReactNode } from "react";
import cart, { hydrate } from "./cartSlice";
import auth, { hydrateAuth } from "./authSlice";
import { authService } from "@/services/auth";
import { subscribeTeam } from "@/services/staff";

export const makeStore = () => configureStore({ reducer: { cart, auth } });
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

const CART_KEY = "bwb_cart";
export const AUTH_USER_KEY = "auth_user";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) store.dispatch(hydrate(JSON.parse(saved)));
    } catch { /* ignore */ }
    let alive = true;
    const refresh = async () => {
      try {
        const user = await authService.current();
        if (!alive) return;
        if (!user) {
          sessionStorage.removeItem("auth_token");
        }
        store.dispatch(hydrateAuth(user));
      } catch { if (alive && !store.getState().auth.hydrated) store.dispatch(hydrateAuth(null)); }
    };
    void refresh();
    const stopTeam = subscribeTeam(() => { void refresh(); });
    window.addEventListener("focus", refresh);
    const interval = window.setInterval(refresh, 30000);
    const unsubscribe = store.subscribe(() => {
      const s = store.getState();
      localStorage.setItem(CART_KEY, JSON.stringify(s.cart.lines));
      if (s.auth.user) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(s.auth.user));
      else localStorage.removeItem(AUTH_USER_KEY);
    });
    return () => { alive = false; unsubscribe(); stopTeam(); window.removeEventListener("focus", refresh); window.clearInterval(interval); };
  }, [store]);
  return <Provider store={store}>{children}</Provider>;
}
