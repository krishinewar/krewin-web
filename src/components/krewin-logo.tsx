export function KrewinLogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="krewin-gradient" x1="3" y1="29" x2="29" y2="3" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C3AED" />
          <stop offset="1" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#krewin-gradient)" />
      <path d="M9 7.5v17h4.2v-6.1l7.1 6.1h5.7l-8.8-7.8 8.1-9.2H20l-6.8 7.7V7.5H9Z" fill="white" />
    </svg>
  );
}
