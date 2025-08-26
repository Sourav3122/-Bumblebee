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
        <path d="M12 10.5c-1.5 0-3 1-3.5 2.5-1 3.5 1 6.5 4.5 6.5s5.5-3 4.5-6.5C17 11.5 15.5 10.5 14 10.5" />
        <path d="M12 10.5c0-4-3-6-6-6" />
        <path d="M12 10.5c0-4 3-6 6-6" />
      </g>
      <g className="bumblebee-wing">
        <path d="M6 9c0-3.5 2.5-6 6-6" />
        <path d="M18 9c0-3.5-2.5-6-6-6" />
      </g>
    </svg>
  );
}
