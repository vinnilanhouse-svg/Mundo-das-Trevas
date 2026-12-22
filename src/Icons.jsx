import React from "react";

const paths = {
  external: "M5 19 19 5M6 5h13v13",
  list: "M9 5h12M9 12h12M9 19h12M3 5h.8M3 12h.8M3 19h.8",
  chevron: "m6 9 6 6 6-6",
  history: "M3 5v5h5 M3 10a9 9 0 1 1 1.3 7 M12 7v5l3 2",
  filter:
    "M3 8h4m4 0h10M3 16h10m4 0h4M11 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm6 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  compass:
    "M12 1l2 9 9 2-9 2-2 9-2-9-9-2 9-2z M5 5l2 2m10 0 2-2M5 19l2-2m10 0 2 2",
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  book: "M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1m0-15c3-2 6-2 9-1v15c-3-1-6-1-9 1V5Z",
  search: "M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  star: "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z",
  close: "m6 6 12 12M6 18 18 6",
  info: "M12 11v6m0-10v.1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  menu: "M4 6h16M4 12h16M4 18h16",
  mail: "M3 5h18v14H3z M3 5l9 7 9-7",
  sheet: "M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7m-7 4h7",
};
export function Icon({ name, size = 20, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d={paths[name] || paths.book} />
    </svg>
  );
}
export function Sigil({ kind = "vampire", className = "" }) {
  const designs = {
    vampire: (
      <>
        <path d="m16 22 16 33 16-33-8 4-8-10-8 10Z" />
        <path d="m24 26 8 18 8-18M32 16v28" />
        <circle cx="32" cy="10" r="2" />
      </>
    ),
    mage: (
      <>
        <circle cx="32" cy="32" r="23" />
        <path d="m32 8 7 17 18 7-18 7-7 17-7-17-18-7 18-7Z" />
        <circle cx="32" cy="32" r="6" />
      </>
    ),
    ghost: (
      <>
        <path d="M15 51V29a17 17 0 0 1 34 0v22l-8-5-9 7-9-7Z" />
        <path d="M25 29v7m14-7v7m-13 6q6-5 12 0" />
      </>
    ),
    fae: (
      <>
        <path d="M32 52V15m0 22C3 39 8 6 27 24l5 13c29 2 24-31 5-13Zm0 0C8 35 12 61 28 45m4-8c24-2 20 24 4 8M25 9l7 6 7-6" />
      </>
    ),
    hunter: (
      <>
        <circle cx="32" cy="32" r="19" />
        <path d="M32 5v17m0 20v17M5 32h17m20 0h17M25 32h14m-7-7v14" />
      </>
    ),
  };
  return (
    <svg
      className={`sigil ${className}`}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {designs[kind]}
    </svg>
  );
}
