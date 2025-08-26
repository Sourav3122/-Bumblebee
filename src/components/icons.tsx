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
          animation: pulse 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
          transform-origin: center;
        }
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.1);
            opacity: 0.9;
          }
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
