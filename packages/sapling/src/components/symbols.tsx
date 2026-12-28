import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement>;

/**
 * The interface icons, drawn like the ones inside Compose's components, which its package doesn't export. They are
 * Matthew Blode's, under the license in `LICENSE-ICONS.md`. Size them with a class.
 */
const Symbol = (props: Props) => (
  <svg
    fill="none"
    height={24}
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2}
    viewBox="0 0 24 24"
    width={24}
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  />
);

export const ArrowRightIcon = (props: Props) => (
  <Symbol {...props}>
    <path d="M5 12h14M12 5l7 7-7 7" />
  </Symbol>
);

export const CheckmarkIcon = (props: Props) => (
  <Symbol {...props}>
    <path d="M5 12.75 10 19l9-14" />
  </Symbol>
);

export const CopyIcon = (props: Props) => (
  <Symbol {...props}>
    <rect height={11} rx={2} width={11} x={9} y={9} />
    <path d="M5 15H4c-1.1046 0-2-.8954-2-2V4c0-1.1046.8954-2 2-2h9c1.1046 0 2 .8954 2 2v1" />
  </Symbol>
);

export const MenuIcon = (props: Props) => (
  <Symbol {...props}>
    <path d="M3 12h18M3 6h18M3 18h18" />
  </Symbol>
);

export const SearchIcon = (props: Props) => (
  <Symbol {...props}>
    <path d="m20 20-3.95-3.95M18 11c0 3.866-3.134 7-7 7s-7-3.134-7-7 3.134-7 7-7 7 3.134 7 7Z" />
  </Symbol>
);

export const StarIcon = (props: Props) => (
  <Symbol fill="currentColor" stroke="none" {...props}>
    <path d="M13.9106 2.1963c-.7687-1.595-3.0516-1.595-3.8203 0L8.0752 6.3775a.118.118 0 0 1-.0917.0634l-4.639.6055c-1.7548.229-2.4873 2.3917-1.1793 3.6211l3.3936 3.1896a.1.1 0 0 1 .0316.0921l-.8519 4.5555c-.33 1.7647 1.5437 3.0701 3.0894 2.2394l4.1124-2.2099a.128.128 0 0 1 .1202 0l4.1125 2.2099c1.5457.8307 3.4194-.4747 3.0894-2.2394l-.852-4.5555a.101.101 0 0 1 .0316-.0921l3.3936-3.1896c1.3081-1.2294.5755-3.392-1.1792-3.621l-4.639-.6055a.118.118 0 0 1-.0917-.0635z" />
  </Symbol>
);
