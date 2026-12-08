// src/utils/formatPrice.js
// Shows any price as EGP, even if the stored value is text like "$1,250" or "1250 EGP".
export const formatPrice = (value) => {
  if (value === null || value === undefined || value === "") return "";

  // Keep digits, dot and minus only: "$1,250.50" -> "1250.50"
  const number =
    typeof value === "number"
      ? value
      : parseFloat(String(value).replace(/[^0-9.-]/g, ""));

  // If it still isn't a number, show the original text without the $ sign
  if (!Number.isFinite(number)) return String(value).replace(/\$/g, "").trim();

  return new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0,
  }).format(number);
};