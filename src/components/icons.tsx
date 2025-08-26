import type { SVGProps } from "react";

export function BumblebeeLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      {...props}
    >
      <title>Bumblebee Logo</title>
      <style>{`
        .bumblebee-logo-body {
          animation: float 6s ease-in-out infinite;
        }
        .bumblebee-logo-wing {
          transform-origin: 50% 50%;
          animation: flap 0.2s ease-in-out infinite alternate;
        }
        @keyframes float {
          0% { transform: translate(0, 0); }
          50% { transform: translate(0, -2px); }
          100% { transform: translate(0, 0); }
        }
        @keyframes flap {
          from { transform: scale(1) rotate(0deg); }
          to { transform: scale(1.05) rotate(2deg); }
        }
      `}</style>
      <g className="bumblebee-logo-body">
        <g className="bumblebee-logo-wing" fill="hsl(var(--primary))">
          <path d="M12 2L6 8v8l6 6 6-6V8l-6-6zM8 15.168V8.832L12 4.664l4 4.168v6.336L12 19.336l-4-4.168z" />
        </g>
        <path
          fill="hsl(var(--foreground))"
          d="M12 13.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm-3-2a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm6 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3z"
        />
      </g>
    </svg>
  );
}
