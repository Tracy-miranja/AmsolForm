import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import api from "../../../api/axiosInstance";

export function useSavedCards() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      const { data } = await api.get("/api/employer/billing/cards");
      setCards(data.cards || []);
    } catch {
      setCards([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const remove = useCallback(async (id) => {
    try {
      await api.delete(`/api/employer/billing/cards/${id}`);
      setCards((current) => current.filter((c) => c.id !== id));
      toast.success("Card removed.");
      return true;
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not remove the card.");
      return false;
    }
  }, []);

  return { cards, loading, reload, remove };
}

export const cardLabel = (c) =>
  `${c.brand ? c.brand.charAt(0).toUpperCase() + c.brand.slice(1) : "Card"} ending ${c.last4}`;

export const cardExpiry = (c) => {
  if (!c.expMonth || !c.expYear) return "";
  const expired = new Date(Number(c.expYear), Number(c.expMonth), 1) <= new Date();
  return `${String(c.expMonth).padStart(2, "0")}/${String(c.expYear).slice(-2)}${expired ? " (expired)" : ""}`;
};

export const isExpired = (c) =>
  !!c.expMonth && !!c.expYear && new Date(Number(c.expYear), Number(c.expMonth), 1) <= new Date();
