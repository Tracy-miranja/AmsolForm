import { useCallback, useEffect, useRef, useState } from "react";
import api from "../../../api/axiosInstance";

const POLL_MS = 4000;
const GIVE_UP_MS = 150000;
const DONE = { success: "success", failed: "failed", review: "review", refunded: "failed" };

export const verifyUrlFor = (reference = "") =>
  reference.startsWith("TOP-") ? "/api/employer/billing/topup/verify" : "/api/employer/payments/verify";

export function usePayment(onSettled) {
  const [state, setState] = useState({ phase: "idle" });
  const timer = useRef(null);
  const startedAt = useRef(0);
  const settled = useRef(onSettled);
  settled.current = onSettled;

  const stop = () => {
    clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);

  const check = useCallback(async (reference, method, manual = false) => {
    const giveUp = Date.now() - startedAt.current > GIVE_UP_MS;
    try {
      const { data } = await api.get(verifyUrlFor(reference), { params: { reference } });
      if (DONE[data.status]) {
        stop();
        setState({ phase: DONE[data.status], reference, method: data.method || method, data });
        settled.current?.(data, reference);
        return;
      }
      setState((s) => ({ ...s, reference, method: data.method || method, data, error: "", phase: giveUp ? "slow" : "waiting" }));
    } catch (e) {
      setState((s) => ({ ...s, error: manual ? e.response?.data?.message || "Could not check the payment right now." : s.error }));
    }
    if (!giveUp) timer.current = setTimeout(() => check(reference, method), POLL_MS);
  }, []);

  const track = useCallback((reference, method) => {
    stop();
    startedAt.current = Date.now();
    setState({ phase: "waiting", reference, method });
    check(reference, method, true);
  }, [check]);

  const start = useCallback(async (url, payload) => {
    stop();
    setState({ phase: "starting", method: payload.method });
    try {
      const { data } = await api.post(url, payload);
      if (data.alreadyUnlocked) {
        setState({ phase: "success", method: payload.method, data: { ...data, status: "success" } });
        settled.current?.(data, null);
        return;
      }
      if (data.authorizationUrl) {
        setState({ phase: "redirecting", method: payload.method, reference: data.reference });
        window.location.assign(data.authorizationUrl);
        return;
      }
      if (DONE[data.status]) {
        setState({ phase: DONE[data.status], reference: data.reference, method: payload.method, data });
        settled.current?.(data, data.reference);
        return;
      }
      startedAt.current = Date.now();
      setState({ phase: "waiting", reference: data.reference, method: payload.method, data, message: data.message });
      timer.current = setTimeout(() => check(data.reference, payload.method), payload.method === "mpesa" ? 6000 : 2500);
    } catch (e) {
      const body = e.response?.data || {};
      setState({
        phase: "failed", method: payload.method, reference: body.reference,
        data: { failureReason: body.message || "Could not start the payment. Please try again." },
      });
    }
  }, [check]);

  const checkNow = useCallback(() => {
    if (!state.reference) return;
    stop();
    startedAt.current = Date.now();
    check(state.reference, state.method, true);
  }, [check, state.reference, state.method]);

  const reset = useCallback(() => {
    stop();
    setState({ phase: "idle" });
  }, []);

  return { state, start, track, checkNow, reset, busy: ["starting", "redirecting", "waiting"].includes(state.phase) };
}
