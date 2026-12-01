import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size = 18): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "square",
  strokeLinejoin: "miter",
  "aria-hidden": true,
});

export function SearchIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L20.5 20.5" />
    </svg>
  );
}

export function SunIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5V5M12 19V21.5M2.5 12H5M19 12H21.5M5.3 5.3L7.1 7.1M16.9 16.9L18.7 18.7M18.7 5.3L16.9 7.1M7.1 16.9L5.3 18.7" />
    </svg>
  );
}

export function MoonIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" />
    </svg>
  );
}

export function HeartIcon({
  size = 17,
  filled = false,
  ...props
}: IconProps & { filled?: boolean }) {
  return (
    <svg {...base(size)} fill={filled ? "currentColor" : "none"} {...props}>
      <path d="M12 20.2C12 20.2 4 14.8 4 9.1C4 6.2 6.2 4.2 8.7 4.2C10.2 4.2 11.4 5 12 6.1C12.6 5 13.8 4.2 15.3 4.2C17.8 4.2 20 6.2 20 9.1C20 14.8 12 20.2 12 20.2Z" />
    </svg>
  );
}

export function BookmarkIcon({
  size = 17,
  filled = false,
  ...props
}: IconProps & { filled?: boolean }) {
  return (
    <svg {...base(size)} fill={filled ? "currentColor" : "none"} {...props}>
      <path d="M6 3.5H18V20.5L12 16.2L6 20.5V3.5Z" />
    </svg>
  );
}

export function CopyIcon({ size = 17, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="8.5" y="8.5" width="11" height="12" />
      <path d="M15.5 8.5V4.5H4.5V16.5H8.5" />
    </svg>
  );
}

export function CheckIcon({ size = 17, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M4.5 12.5L9.5 17.5L19.5 6.5" />
    </svg>
  );
}

export function ShareImageIcon({ size = 17, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="3.5" y="4.5" width="17" height="15" />
      <path d="M3.5 15.5L8.5 11L12.5 14.5L16 11.5L20.5 15.5" />
      <circle cx="8.5" cy="8.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function MenuIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M3.5 7H20.5M3.5 12H20.5M3.5 17H20.5" />
    </svg>
  );
}

export function CloseIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M5.5 5.5L18.5 18.5M18.5 5.5L5.5 18.5" />
    </svg>
  );
}

export function FlagIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M5.5 21V4H18.5L15.5 9L18.5 14H5.5" />
    </svg>
  );
}

export function DownloadIcon({ size = 17, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M12 4V15.5M7.5 11L12 15.5L16.5 11M4.5 19.5H19.5" />
    </svg>
  );
}

export function ArrowLeftIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M19 12H5.5M10.5 7L5.5 12L10.5 17" />
    </svg>
  );
}

export function EditIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M4.5 19.5H8.5L18.5 9.5L14.5 5.5L4.5 15.5V19.5Z" />
      <path d="M12.5 7.5L16.5 11.5" />
    </svg>
  );
}

export function TrashIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M4.5 6.5H19.5M9.5 6.5V4H14.5V6.5M6.5 6.5L7.5 20H16.5L17.5 6.5" />
    </svg>
  );
}

export function QuillIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M19.5 4.5C14.5 4.5 9.5 7.5 6.5 14.5L4.5 19.5L9.5 17.5C15.5 15 19.5 10.5 19.5 4.5Z" />
      <path d="M8 16L14 10" />
    </svg>
  );
}
