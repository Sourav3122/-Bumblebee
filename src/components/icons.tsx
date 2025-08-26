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
        .health-logo-heartbeat {
          animation: heartbeat 1.5s ease-in-out infinite;
          transform-origin: center;
        }
        @keyframes heartbeat {
          0% { transform: scale(1); }
          10% { transform: scale(1.15); }
          20% { transform: scale(1); }
          30% { transform: scale(1.15); }
          40% { transform: scale(1); }
          100% { transform: scale(1); }
        }
      `}</style>
      <g className="health-logo-heartbeat">
        <path
          fill="hsl(var(--primary))"
          d="M13 4v5h5v2h-5v5h-2v-5H6v-2h5V4h2z"
        />
      </g>
    </svg>
  );
}
