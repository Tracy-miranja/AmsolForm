const PHONE_KEY = "amsolMpesaPhone";

export const rememberedPhone = () => {
  try { return localStorage.getItem(PHONE_KEY) || ""; } catch { return ""; }
};

export const rememberPhone = (phone) => {
  try { localStorage.setItem(PHONE_KEY, phone); } catch { /* storage unavailable */ }
};

export const validPhone = (value) => /^(?:\+?254|0)?[17]\d{8}$/.test(String(value || "").replace(/[\s-]/g, ""));

export function paymentPayload(choice) {
  if (choice.kind === "mpesa") return { method: "mpesa", phone: choice.phone.replace(/[\s-]/g, "") };
  if (choice.kind === "saved") return { method: "saved_card", cardId: choice.cardId };
  return { method: "card", saveCard: !!choice.saveCard };
}

export function choiceReady(choice) {
  if (choice.kind === "mpesa") return validPhone(choice.phone);
  if (choice.kind === "saved") return !!choice.cardId;
  return true;
}
