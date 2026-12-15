export const palette = { bg: '#0d1117', panel: '#11161d', line: '#2a313a', text: '#f0f2f5', muted: '#9ba5b1', silver: '#c6cdd5' };
export const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]);
export function svg(width, height, title, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><defs><linearGradient id="surface" x2="1" y2="1"><stop stop-color="#171d25"/><stop offset="1" stop-color="#0d1117"/></linearGradient></defs><g font-family="Arial,Helvetica,sans-serif">${body}</g></svg>\n`;
}
export const text = (x, y, value, size = 16, color = palette.text, extra = '') => `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" ${extra}>${esc(value)}</text>`;
export const panel = (w, h) => `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="18" fill="url(#surface)" stroke="${palette.line}"/>`;
