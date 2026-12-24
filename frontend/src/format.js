const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export const rupees = (n) => `₹${inr.format(n)}`;

// 1444948 -> "₹14.4 lakh"
export function shortRupees(n) {
  if (n >= 1e7) return `₹${+(n / 1e7).toFixed(2)} crore`;
  if (n >= 1e5) return `₹${+(n / 1e5).toFixed(1)} lakh`;
  return rupees(n);
}

export const shortDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long" });

// Month name, some months from now
export const monthFromNow = (months) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() + months, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
};
