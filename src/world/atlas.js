/** Original painted sprite sheets. Rectangles are in source pixels, with
 * the bottom centre as anchor. The same crops serve the map and postcards. */
export const buildings = [
  [13, 0, 296, 298, 'Hearth cottage'], [345, 5, 238, 303, 'Observatory'],
  [632, 0, 298, 296, 'Glasshouse'], [948, 0, 300, 312, 'Windmill'],
  [41, 299, 268, 318, 'Lighthouse'], [314, 318, 305, 304, 'Watermill'],
  [655, 299, 258, 320, 'Library tower'], [946, 329, 308, 287, 'Market'],
  [14, 623, 295, 296, 'Blue cottage'], [310, 622, 318, 293, 'Treehouse'],
  [635, 622, 299, 298, 'Rose pavilion'], [938, 622, 316, 294, 'Apiary'],
  [10, 950, 300, 281, 'Fountain'], [348, 916, 217, 332, 'Clock tower'],
  [598, 975, 338, 251, 'Camp'], [945, 915, 309, 332, 'Castle'],
];

export const garden = [
  [0, 12, 327, 297], [359, 0, 247, 306], [623, 8, 320, 299], [994, 0, 214, 308],
  [0, 316, 317, 306], [317, 308, 318, 321], [682, 308, 201, 316], [934, 310, 320, 313],
  [0, 643, 318, 277], [318, 642, 309, 288], [627, 631, 317, 295], [944, 626, 310, 303],
  [9, 986, 303, 228], [315, 935, 309, 309], [637, 932, 275, 322], [938, 983, 316, 237],
];

export const harbour = [
  [22, 0, 392, 407], [424, 0, 396, 406], [856, 12, 373, 396],
  [46, 418, 332, 415], [379, 408, 505, 431], [895, 412, 305, 422],
  [11, 834, 373, 417], [401, 843, 411, 406], [815, 861, 434, 380],
];

export const artUrl = name => new URL('../../assets/world/' + name + '.webp', import.meta.url).href;

export function sprite(ctx, image, rect, x, y, size) {
  const [sx, sy, sw, sh] = rect;
  const ratio = size / Math.max(sw, sh);
  const width = sw * ratio;
  const height = sh * ratio;
  ctx.drawImage(image, sx, sy, sw, sh, x - width / 2, y - height, width, height);
}
