import type { SVGProps } from "react";

export function BumblebeeLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <title>Bumblebee Logo</title>
      <style>{`
        .bumblebee-body {
          animation: float 6s ease-in-out infinite;
        }
        .bumblebee-wing {
          animation: flap 0.3s ease-in-out infinite alternate;
          transform-origin: center;
        }
        @keyframes float {
          0% { transform: translateY(0); }
          50% { transform: translateY(-2px); }
          100% { transform: translateY(0); }
        }
        @keyframes flap {
          from { transform: scaleY(1); }
          to { transform: scaleY(1.1) rotate(2deg); }
        }
      `}</style>
      <g className="bumblebee-body">
        <path d="M12.235 8.481C10.64 6.353 8.356 5 5.8 5c-3.18 0-5.8 2.32-5.8 5.167 0 2.25 1.714 4.143 4.029 4.881" />
        <path d="M5.8 15c-1.843 0-3.4-1.071-4.086-2.619" />
        <path d="M1.714 12.381C1.714 10.224 3.4 8.5 5.8 8.5c1.843 0 3.4 1.071 4.086 2.619" />
        <path d="M8.5 2c-.5 1.5-1.5 2.5-3 3" />
        <path d="M7 19c-1-1-1.5-2.5-1-4" />
      </g>
      <path className="bumblebee-wing" d="M21.928 11.607c-.246-.99-.785-1.785-1.524-2.322s-1.638-.804-2.583-.804h-1.5c-.375 0-.741.07-1.088.204-1.22.48-2.164 1.542-2.56 2.893-.245.84-.368 1.704-.368 2.589 0 .885.123 1.749.368 2.589.396 1.35 1.34 2.413 2.56 2.893.347.135.713.204 1.088.204h1.5c.945 0 1.844-.269 2.583-.804s1.278-1.332 1.524-2.322" />
    </svg>
  );
}