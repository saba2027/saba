interface SabaMarkProps {
  className?: string;
}

/**
 * شعار «مُلوك سَبَأ» الملكي الهندسي الموحّد (تاج سبئي بثلاث ذُرى وجوهرة زمردية وقاعدة مأرب).
 */
export function SabaMark({ className = 'h-8 w-8' }: SabaMarkProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle outer halo ring */}
      <circle
        cx="24"
        cy="24"
        r="21"
        className="stroke-[#9A7412]/35 dark:stroke-[#D4AF37]/35"
        strokeWidth="1.25"
      />
      {/* Top royal emerald diamond finial */}
      <path
        d="M24 7.5L26.9 11.2L24 14.9L21.1 11.2L24 7.5Z"
        className="fill-[#047857] dark:fill-[#10B981]"
      />
      {/* Side finials */}
      <circle
        cx="11.5"
        cy="17"
        r="2.1"
        className="fill-[#9A7412] dark:fill-[#D4AF37]"
      />
      <circle
        cx="36.5"
        cy="17"
        r="2.1"
        className="fill-[#9A7412] dark:fill-[#D4AF37]"
      />
      {/* Main Sabaean royal crown silhouette */}
      <path
        d="M11.5 19.8L16.8 25.8L24 15.6L31.2 25.8L36.5 19.8L34.4 31.8H13.6L11.5 19.8Z"
        className="stroke-[#9A7412] fill-[#9A7412]/12 dark:stroke-[#D4AF37] dark:fill-[#D4AF37]/14"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Central emerald jewel inside the crown */}
      <path
        d="M24 22.8L26.6 26.2L24 29.6L21.4 26.2L24 22.8Z"
        className="fill-[#047857] dark:fill-[#059669]"
      />
      {/* Stepped Ma'rib base band */}
      <path
        d="M13 35.6H35"
        className="stroke-[#9A7412] dark:stroke-[#D4AF37]"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M17.5 39H30.5"
        className="stroke-[#047857] dark:stroke-[#059669]"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
