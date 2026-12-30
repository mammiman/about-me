// Boyun askısı katlanıp M olur; parlak kısmı ve sarkan kart birlikte Y'dir.
// Menü, sekme simgesi ve kartın ön yüzü bu çizimi kullanır (64 x 64).
export const LOGO = [
  ['#a87408', 'M4 4h12v54H4zM48 4h12v54H48z'],
  ['#ffc629', 'M4 4h14l14 20.5L46 4h14L40 33H24z'],
  ['#eef1fa', 'M27.5 37h9a3.5 3.5 0 0 1 3.5 3.5v17a3.5 3.5 0 0 1-3.5 3.5h-9a3.5 3.5 0 0 1-3.5-3.5v-17a3.5 3.5 0 0 1 3.5-3.5z']
];
const paths = LOGO.map(([color, d]) => `<path fill="${color}" d="${d}"/>`).join('');

export const logo = `<svg class="logo" viewBox="0 0 64 64" width="34" height="34" aria-hidden="true">${paths}</svg>`;
// Zemini lacivert: beyaz kart açık renkli sekmede de görünsün
export const tabIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#101a3a"/><g transform="translate(7 6.5) scale(.78)">${paths}</g></svg>\n`;
