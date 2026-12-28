import type { SVGProps } from "react";

/** The mark's height for each unit of its width. */
const RATIO = 16 / 20;

/** From this height up, the fine lines of the detailed drawing stay sharp. */
const DETAILED = 48;

/**
 * The Compose logo, in the colour of the text around it, so it follows the theme. `size` is its width in pixels, which
 * gives its lines the same weight and spacing as Sapling's at the same `size`. It also picks the drawing: fewer,
 * thicker lines when small. It is hidden from screen readers, for use beside the name.
 */
export function Compose({ size, ...props }: SVGProps<SVGSVGElement> & { size: number }) {
  const height = size * RATIO;
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={height}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 20 16"
      width={size}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {height < DETAILED ? (
        <>
          <path
            d="M12 0.5H0.5V15.5H12A7.5 7.5 0 0 0 12 0.5A7.5 7.5 0 0 0 12 15.5V0.5"
            strokeWidth="1"
          />
          <path
            d="M0.5 2L2 0.5M0.5 4.5L4.5 0.5M0.5 7L7 0.5M0.5 9.5L5.232 4.768M0.5 12L4.5 8M0.5 14.5L4.823 10.177M2 15.5L5.596 11.904M4.5 15.5L6.697 13.303M12 3L14.177 0.823M12 5.5L15.904 1.596M12 8L17.303 2.697M12 10.5L18.404 4.096M12 13L19.177 5.823M12 15.5L19.5 8"
            strokeWidth="0.5"
          />
        </>
      ) : (
        <>
          <path
            d="M12 0.25H0.25V15.75H12A7.75 7.75 0 0 0 12 0.25A7.75 7.75 0 0 0 12 15.75V0.25"
            strokeWidth="0.5"
          />
          <path
            d="M0.25 1.15L1.15 0.25M0.25 2.7L2.7 0.25M0.25 4.25L4.25 0.25M0.25 5.8L5.8 0.25M0.25 7.35L7.35 0.25M0.25 8.9L5.8 3.35M7.35 1.8L8.9 0.25M0.25 10.45L4.45 6.25M0.25 12L4.25 8M0.25 13.55L4.381 9.419M0.25 15.1L4.713 10.637M1.15 15.75L5.194 11.706M2.7 15.75L5.8 12.65M4.25 15.75L6.52 13.48M5.8 15.75L7.35 14.2M7.35 15.75L8.294 14.806M12 1.8L13.419 0.381M12 3.35L14.637 0.713M12 4.9L15.706 1.194M12 6.45L16.65 1.8M12 8L17.48 2.52M12 9.55L18.2 3.35M12 11.1L18.806 4.294M12 12.65L19.287 5.363M12 14.2L19.619 6.581M12 15.75L19.75 8M13.75 15.55L19.55 9.75"
            strokeWidth="0.3"
          />
        </>
      )}
    </svg>
  );
}
