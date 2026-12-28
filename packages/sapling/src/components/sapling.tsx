import type { SVGProps } from "react";

/** From this size up, the fine lines of the detailed drawing stay sharp. */
const DETAILED = 48;

/**
 * The Sapling logo, in the colour of the text around it, so it follows the theme. `size` is its width and height in
 * pixels, and picks the drawing: fewer, thicker lines when small. It is hidden from screen readers, for use beside
 * the name. Alone, give it `role="img"`, an `aria-label` and `aria-hidden={false}`.
 */
export function Sapling({ size, ...props }: SVGProps<SVGSVGElement> & { size: number }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 16 16"
      width={size}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {size < DETAILED ? (
        <>
          <path
            d="M8 15.6A7.6 7.6 0 0 1 8 0.4A7.6 7.6 0 0 1 8 15.6ZM8 15.6A5.067 5.067 0 0 1 8 5.467A5.067 5.067 0 0 1 8 15.6ZM8 15.6A2.533 2.533 0 0 1 8 10.533A2.533 2.533 0 0 1 8 15.6Z"
            strokeWidth="0.8"
          />
          <path
            d="M0.411 7.589L7.589 0.411M0.541 9.459L9.459 0.541M1.012 10.988L3.262 8.738M6.205 5.795L10.988 1.012M1.72 12.28L2.959 11.041M8.508 5.492L12.28 1.72M10.085 5.915L13.374 2.626M11.306 6.694L14.28 3.72M5.541 12.459L7.393 10.607M12.24 7.76L14.988 5.012M5.757 14.243L9.177 10.823M12.869 9.131L15.459 6.541M6.737 15.263L10.196 11.804M13.049 10.951L15.589 8.411M8.438 15.562L10.495 13.505"
            strokeWidth="0.45"
          />
        </>
      ) : (
        <>
          <path
            d="M8 15.75A7.75 7.75 0 0 1 8 0.25A7.75 7.75 0 0 1 8 15.75ZM8 15.75A5.167 5.167 0 0 1 8 5.417A5.167 5.167 0 0 1 8 15.75ZM8 15.75A2.583 2.583 0 0 1 8 10.583A2.583 2.583 0 0 1 8 15.75Z"
            strokeWidth="0.5"
          />
          <path
            d="M0.45 6.25L6.25 0.45M0.25 8L8 0.25M0.381 9.419L9.419 0.381M0.713 10.637L3.867 7.483M4.9 6.45L10.637 0.713M1.194 11.706L2.862 10.038M7.454 5.446L11.706 1.194M1.8 12.65L2.921 11.529M8.946 5.504L12.65 1.8M10.126 5.874L13.48 2.52M11.1 6.45L14.2 3.35M11.903 7.197L14.806 4.294M5.46 13.64L8.473 10.627M12.538 8.112L15.287 5.363M5.933 14.717L9.55 11.1M12.983 9.217L15.619 6.581M6.765 15.435L10.269 11.931M13.167 10.583L15.75 8M8 15.75L10.583 13.167M12.797 12.503L15.55 9.75"
            strokeWidth="0.3"
          />
        </>
      )}
    </svg>
  );
}
