/**
 * Nepal Currency Formatter
 * Converts numeric values to Nepalese Rupee format
 */

export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return "Rs. 0";
  const num = Number(amount);
  if (isNaN(num)) return "Rs. 0";
  return `Rs. ${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const formatCurrencyShort = (amount) => {
  if (amount === null || amount === undefined) return "Rs. 0";
  const num = Number(amount);
  if (isNaN(num)) return "Rs. 0";
  return `Rs. ${Math.floor(num).toLocaleString("en-IN")}`;
};

export const getCurrencySymbol = () => "Rs.";

export default formatCurrency;
