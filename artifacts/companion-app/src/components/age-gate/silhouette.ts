// Stylised female figure (three-quarter pose, one arm raised into the hair).
// Drawn in a 400×800 box. It is always rendered heavily blurred behind the
// fluted glass, so the shapes only need to read as a soft, sensual outline.
export const SILHOUETTE_VIEWBOX = { width: 400, height: 800 } as const;

export const SILHOUETTE_PATHS: string[] = [
  // Torso, hips and legs
  "M200 188 C196 205 190 218 168 230 C148 240 140 262 142 290 C144 330 150 360 160 385 " +
    "C166 400 160 420 150 445 C132 485 128 520 136 560 C144 620 150 700 148 800 L272 800 " +
    "C270 720 280 640 288 580 C296 530 294 490 278 455 C262 420 252 400 254 380 " +
    "C258 350 282 330 284 300 C286 275 274 252 262 240 C258 236 252 232 246 230 " +
    "C232 222 226 210 226 192 Z",
  // Raised arm, hand resting in the hair
  "M246 232 C270 210 292 170 300 130 C304 105 296 90 278 86 C258 82 238 92 228 104 " +
    "L236 118 C250 108 266 104 274 112 C280 120 276 140 268 162 C258 190 246 208 236 222 Z",
  // Head
  "M213 106 C232 106 247 125 247 148 C247 171 232 190 213 190 C194 190 179 171 179 148 " +
    "C179 125 194 106 213 106 Z",
  // Long hair falling over the shoulder
  "M180 130 C176 95 200 82 222 84 C250 86 258 112 254 140 C252 160 246 175 240 185 " +
    "C232 200 214 205 200 200 C186 215 172 240 166 262 C158 240 168 210 178 190 " +
    "C170 170 176 150 180 130 Z",
];
