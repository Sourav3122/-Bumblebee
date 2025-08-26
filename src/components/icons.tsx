import type { SVGProps } from "react";

export function BumblebeeLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      {...props}
    >
      <title>Healthcare Logo</title>
      <style>{`
        .health-logo-pulse {
          animation: pulse 2s ease-in-out infinite;
          transform-origin: center;
        }
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
      `}</style>
      <g className="health-logo-pulse">
        <path
          fill="hsl(var(--primary))"
          d="M13 4v5h5v2h-5v5h-2v-5H6v-2h5V4h2z"
        />
      </g>
    </svg>
  );
}
