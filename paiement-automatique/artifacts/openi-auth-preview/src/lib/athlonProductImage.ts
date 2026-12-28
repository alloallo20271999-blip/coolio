/** Presentation only: stable HONOR photograph, never a change to catalogue data. */
export function athlonProductImage(data: Record<string, unknown>, base: string): string {
  const name = typeof data.name === 'string' ? data.name : '';
  const vip = name.match(/\bVIP\s*([1-9]\d*)\b/i);
  let index = 0;
  if (vip) index = (Number(vip[1]) - 1) % 5;
  else for (const character of name) index = (index * 31 + character.charCodeAt(0)) % 5;
  const images = ['honor-200-smart-crop.png', 'honor-400-lite-crop.png', 'honor-400-pro-crop.png', 'honor-magic7-pro-crop.png', 'honor-magic7-silver-crop.png'];
  return `${base}honor/${images[index]}`;
}
