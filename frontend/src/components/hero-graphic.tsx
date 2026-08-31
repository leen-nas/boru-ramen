/**
 * The Hero's visual: a flat, top-down icon of a ramen bowl — a badge/app-
 * icon read, not a scene. One vermillion disc for the bowl, one black
 * spiral for the noodles, a handful of solid-shape toppings, and two
 * straight chopsticks resting across one edge. Nothing overlaps into
 * clutter and every shape is flat color — no gradients, no linework
 * inside the toppings, no photographic texture.
 *
 * Colors are the two design tokens plus the page background showing
 * through: var(--ink) for outlines/noodles/scallion, var(--accent) for
 * the bowl, var(--background) for the egg (reads as a pale cutout
 * against the red bowl without introducing a third color).
 */
export function HeroGraphic({ className = "h-full w-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 480" className={className} aria-hidden="true">
      {/* Bowl, viewed from directly above: one filled disc, thin outline. */}
      <circle cx="240" cy="240" r="190" fill="var(--accent)" stroke="var(--ink)" strokeWidth="8" />

      {/* Chopsticks resting across one edge of the bowl, top-down — laid
          flat at a single corner, tips just grazing in past the rim, not
          spanning the whole bowl or lifting anything. Drawn before the
          noodle swirl so the swirl and toppings sit visually on top. */}
      <line x1="281" y1="269" x2="436" y2="378" stroke="var(--ink)" strokeWidth="14" strokeLinecap="round" />
      <line x1="270" y1="285" x2="425" y2="394" stroke="var(--ink)" strokeWidth="14" strokeLinecap="round" />

      {/* Single continuous noodle swirl, coiled like a rope. */}
      <path
        d="M 372 240 Q 368.6 263.6, 364.8 274.8 Q 361 286, 355.3 296.2 Q 349.6 306.4, 342.2 315.3 Q 334.9 324.2, 326.1 331.6 Q 317.3 338.9, 307.4 344.5 Q 297.6 350.1, 287 353.8 Q 276.4 357.5, 265.4 359.2 Q 254.4 360.8, 243.4 360.5 Q 232.4 360.2, 221.8 357.9 Q 211.2 355.6, 201.3 351.4 Q 191.3 347.3, 182.4 341.5 Q 173.5 335.7, 165.9 328.4 Q 158.2 321.2, 152.1 312.8 Q 146 304.4, 141.5 295.1 Q 137.1 285.8, 134.4 276 Q 131.7 266.2, 130.9 256.2 Q 130.1 246.1, 131.1 236.3 Q 132.1 226.4, 134.8 216.9 Q 137.5 207.5, 141.9 198.8 Q 146.2 190.1, 152 182.5 Q 157.8 174.8, 164.7 168.4 Q 171.7 162, 179.7 157 Q 187.6 152.1, 196.2 148.7 Q 204.8 145.3, 213.7 143.5 Q 222.7 141.7, 231.7 141.6 Q 240.7 141.5, 249.5 143 Q 258.2 144.5, 266.4 147.6 Q 274.7 150.6, 282.1 155 Q 289.6 159.4, 296 165 Q 302.5 170.6, 307.7 177.2 Q 312.9 183.8, 316.8 191.2 Q 320.7 198.5, 323.2 206.3 Q 325.6 214.1, 326.6 222.2 Q 327.6 230.2, 327.2 238.1 Q 326.7 246.1, 324.8 253.7 Q 322.9 261.3, 319.7 268.3 Q 316.5 275.4, 312.2 281.6 Q 307.8 287.9, 302.5 293.1 Q 297.2 298.4, 291.1 302.5 Q 285 306.7, 278.3 309.6 Q 271.7 312.5, 264.7 314.2 Q 257.8 315.8, 250.8 316.1 Q 243.7 316.5, 236.9 315.6 Q 230 314.6, 223.6 312.5 Q 217.1 310.4, 211.3 307.2 Q 205.4 304, 200.3 299.8 Q 195.2 295.7, 191.1 290.7 Q 186.9 285.8, 183.8 280.3 Q 180.6 274.8, 178.6 269 Q 176.5 263.1, 175.6 257.1 Q 174.7 251.1, 174.8 245.1 Q 175 239.1, 176.3 233.4 Q 177.5 227.6, 179.8 222.3 Q 182 217, 185.1 212.3 Q 188.2 207.6, 192 203.6 Q 195.8 199.7, 200.2 196.5 Q 204.6 193.4, 209.4 191.1 Q 214.2 188.9, 219.2 187.6 Q 224.2 186.3, 229.2 186 Q 234.3 185.6, 239.2 186.2 Q 244.1 186.8, 248.7 188.2 Q 253.3 189.6, 257.5 191.8 Q 261.6 194, 265.2 196.9 Q 268.8 199.7, 271.8 203.1 Q 274.7 206.5, 276.9 210.3 Q 279.1 214, 280.5 218 Q 282 222, 282.6 226.1 Q 283.3 230.2, 283.1 234.2 Q 283 238.2, 282.2 242 Q 281.4 245.8, 279.9 249.3 Q 278.4 252.8, 276.4 255.8 Q 274.4 258.9, 271.9 261.4 Q 269.4 264, 266.6 265.9 Q 263.7 267.9, 260.7 269.2 Q 257.7 270.6, 254.5 271.3 Q 251.4 272.1, 248.3 272.2 Q 245.2 272.3, 242.3 271.9 Q 239.3 271.5, 236.6 270.5 Q 233.9 269.6, 231.6 268.2 Q 229.2 266.8, 227.2 265 Q 225.2 263.3, 223.7 261.3 Q 222.1 259.3, 221 257.1 Q 220 255, 219.4 252.8 Q 218.7 250.6, 218.6 248.4 Q 218.4 246.2, 218.7 244.1 Q 218.9 242.1, 219.6 240.2 Q 220.2 238.3, 221.1 236.7 Q 222.1 235.1, 223.2 233.8 Q 224.4 232.5, 225.7 231.6 T 227.1 230.6"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Toppings — solid shapes only, no linework, kept off to one side
          away from the chopsticks and clear of the swirl. */}
      <circle cx="330" cy="176" r="27" fill="var(--background)" stroke="var(--ink)" strokeWidth="4" />
      <circle cx="168" cy="330" r="11" fill="var(--ink)" />
      <circle cx="150" cy="180" r="9" fill="var(--ink)" />
    </svg>
  );
}
