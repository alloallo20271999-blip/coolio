/** Substitute only explicitly configured values; never infer merchant details. */
export function manualUssd(data: Record<string, unknown>, amount: number): string {
  const text = (value: unknown) => typeof value === 'string' ? value : '';
  const template = text(data.ussd_template).trim();
  const values: Record<string, string> = {
    amount: String(amount),
    account: text(data.merchant_account),
    merchant_code: text(data.merchant_code),
  };
  if (/\{(account|merchant_code)\}/.test(template) &&
      [...template.matchAll(/\{(account|merchant_code)\}/g)].some(match => !values[match[1]])) return '';
  const result = template.replace(/\{(amount|account|merchant_code)\}/g, (_, key: string) => values[key]);
  return /[{}]/.test(result) ? '' : result;
}
