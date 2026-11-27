// components/Icon.tsx
import type { ServiceIcon } from "@/data/services";

type IconName = 
  | ServiceIcon 
  | "sterile" 
  | "scanner" 
  | "price" 
  | "doctor" 
  | "shield" 
  | "clock" 
  | "star"
  | "document"
  | "chart"
  | "user"
  | "check"
  | "phone";

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  const paths: Record<IconName, JSX.Element> = {
    tooth: (
      <path d="M12 3.5c-2.2 0-3.3 1.3-5.1 1.3-2 0-3.2 1.7-3.2 4.2 0 2.5.8 4.1 1.3 6.5.4 2 .4 4.5 2 4.5 1.4 0 1.3-2.2 2-4 .4-1 .9-1.6 2-1.6s1.6.6 2 1.6c.7 1.8.6 4 2 4 1.6 0 1.6-2.5 2-4.5.5-2.4 1.3-4 1.3-6.5 0-2.5-1.2-4.2-3.2-4.2-1.8 0-2.9-1.3-5.1-1.3Z" />
    ),
    implant: (
      <>
        <path d="M12 3v5" />
        <path d="M9.5 6.5h5" />
        <path d="M8.5 9.5h7M9 12.2h6M9.6 15h4.8M10.4 17.6h3.2" />
        <path d="M12 15v6" />
      </>
    ),
    braces: (
      <>
        <path d="M3 8.5c3.2-1.4 5.8-1.4 9 0 3.2-1.4 5.8-1.4 9 0" />
        <path d="M3 15.5c3.2 1.4 5.8 1.4 9 0 3.2 1.4 5.8 1.4 9 0" />
        <rect x="4" y="10.3" width="3" height="3.4" rx="1" />
        <rect x="10.5" y="10.3" width="3" height="3.4" rx="1" />
        <rect x="17" y="10.3" width="3" height="3.4" rx="1" />
      </>
    ),
    whitening: (
      <>
        <path d="M12 3.8c-1.9 0-2.9 1.1-4.4 1.1-1.7 0-2.8 1.5-2.8 3.7 0 2.2.7 3.6 1.1 5.7.4 1.8.4 4 1.8 4 1.2 0 1.1-2 1.8-3.5.3-.9.8-1.4 1.7-1.4s1.4.5 1.7 1.4c.7 1.5.6 3.5 1.8 3.5 1.4 0 1.4-2.2 1.8-4 .4-2.1 1.1-3.5 1.1-5.7 0-2.2-1.1-3.7-2.8-3.7-1.5 0-2.5-1.1-4.4-1.1Z" />
        <path d="M18.5 3.2l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7.7-1.6Z" strokeWidth={1.2} />
      </>
    ),
    child: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 20.5c.9-3.4 3.6-5.2 7-5.2s6.1 1.8 7 5.2" />
        <path d="M10.4 8.6h.01M13.6 8.6h.01" strokeWidth={2.2} />
      </>
    ),
    hygiene: (
      <>
        <path d="M4 18.5 15.5 7" />
        <path d="M14 4.4l1.6-1.6a2.2 2.2 0 0 1 3.1 3.1L17.1 7.5" />
        <path d="M5.8 16.4l1.8 1.8" />
        <path d="M4 21h5" />
      </>
    ),
    sterile: (
      <>
        <path d="M12 2.8 4.7 6v5.6c0 4.4 3 8.2 7.3 9.6 4.3-1.4 7.3-5.2 7.3-9.6V6L12 2.8Z" />
        <path d="m8.8 11.8 2.2 2.2 4.2-4.4" />
      </>
    ),
    scanner: (
      <>
        <path d="M3.5 8V5.5A2 2 0 0 1 5.5 3.5H8M16 3.5h2.5a2 2 0 0 1 2 2V8M20.5 16v2.5a2 2 0 0 1-2 2H16M8 20.5H5.5a2 2 0 0 1-2-2V16" />
        <circle cx="12" cy="12" r="3.4" />
      </>
    ),
    price: (
      <>
        <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
        <path d="M8 5v14M16 5v14M3.5 12h17" />
      </>
    ),
    doctor: (
      <>
        <circle cx="12" cy="7.5" r="3.5" />
        <path d="M5.5 20.5c0-3.3 2.9-5.6 6.5-5.6s6.5 2.3 6.5 5.6" />
        <path d="M12 11v4M10 13h4" />
      </>
    ),
    shield: <path d="M12 3 5 6v5.5c0 4.2 2.9 7.9 7 9.2 4.1-1.3 7-5 7-9.2V6l-7-3Z" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </>
    ),
    star: (
      <path
        d="m12 3.8 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8L12 3.8Z"
        fill="currentColor"
        stroke="none"
      />
    ),
    // --- ДОБАВЛЕННЫЕ ИКОНКИ ---
    document: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
      </>
    ),
    chart: (
      <>
        <path d="M3 3v18h18" />
        <path d="M18 17V9M13 17V5M8 17v-3" />
      </>
    ),
    user: (
      <>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </>
    ),
    check: (
      <path d="m5 12 4.5 4.5L19 7" />
    ),
    phone: (
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    ),
  };

  return <svg {...common}>{paths[name]}</svg>;
}