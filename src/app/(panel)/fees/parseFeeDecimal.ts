export function parseFeeDecimal(value: string): number | null {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return null;

  const [integer, decimal = ""] = value.split(".");
  const amount = Number(integer) * 100 + Number(decimal.padEnd(2, "0"));
  return Number.isSafeInteger(amount) ? amount : null;
}
