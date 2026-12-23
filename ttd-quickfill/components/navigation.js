import { categories } from '../scripts/common.js';
export function navigation(active) {
  return '<nav aria-label="Booking categories">' +
    Object.entries({...categories,settings:'Settings'}).map(([key,label]) =>
      `<button data-route="${key}" ${key===active?'aria-current="page"':''}>${label}</button>`
    ).join('') + '</nav>';
}
