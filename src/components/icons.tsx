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
          animation: flap 0.4s ease-in-out infinite alternate;
          transform-origin: 50% 50%;
        }
        @keyframes float {
          0% { transform: translateY(0); }
          50% { transform: translateY(-1.5px); }
          100% { transform: translateY(0); }
        }
        @keyframes flap {
          from { transform: scale(1) rotate(0deg); }
          to { transform: scale(1.05) rotate(3deg); }
        }
      `}</style>
      <g className="bumblebee-body">
        <path d="M12 17.5a4.5 4.5 0 0 0 4.5-4.5c0-2.5-2-4.5-4.5-4.5s-4.5 2-4.5 4.5a4.5 4.5 0 0 0 4.5 4.5z" />
        <path d="M12 8.5V4" />
        <path d="M12 20v-3.5" />
      </g>
      <g className="bumblebee-wing">
        <path d="M5 8.5a7 7 0 0 1 14 0" />
      </g>
    </svg>
  );
}
