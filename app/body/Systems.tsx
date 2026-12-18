import type { Subject } from "./activities";

// Small landmarks for finding a system before opening a full 3D specimen.
export function SystemMark({ subject }: { subject: Subject }) {
  const art: Record<Subject, [string, string, string, string]> = {
    Senses: [
      "#88e7e3",
      "M2 24Q23 -3 46 24Q23 51 2 24ZM13 24A11 11 0 1 0 35 24A11 11 0 1 0 13 24Z",
      "M19 24A5 5 0 1 0 29 24A5 5 0 1 0 19 24Z",
      "M17 20L22 17",
    ],
    Digestion: [
      "#ff947e",
      "M16 3L16 10Q16 15 20 15C26 14 26 9 33 10C50 11 47 38 31 41C22 42 18 35 13 35C9 35 9 38 9 42L4 42C2 30 9 27 17 29C27 31 27 21 19 20Q10 20 11 10L11 3Z",
      "M30 16C40 15 40 32 29 35Q25 36 21 34M33 20Q36 26 31 30",
      "M37 13Q44 18 39 31",
    ],
    Fuel: [
      "#ffb863",
      "M3 22C3 18 5 12 12 10C27 6 29 13 43 12Q48 14 43 23C39 28 29 28 25 31C20 37 13 37 9 40Q3 45 3 34Z",
      "M25 12C24 17 21 20 23 32M14 30Q21 23 29 24L38 20M19 26L14 21",
      "M7 18Q11 12 19 13",
    ],
    Breathing: [
      "#ff9e96",
      "M20 12C14 5 6 17 4 28C2 39 2 44 10 41L19 37Q23 36 22 27ZM28 12C34 5 42 17 44 28C46 39 46 44 38 41L29 37Q25 36 26 27Z",
      "M24 3V18L14 25L9 34M24 18L34 25L39 34M10 24L14 25L16 31M38 24L34 25L32 31",
      "M30 14Q35 15 37 20M16 14Q12 17 10 21",
    ],
    Blood: [
      "#ff7066",
      "M15 13Q11 8 7 11Q2 16 8 26C10 38 31 46 38 44C45 42 44 24 38 18Q35 15 32 17L31 12L34 8Q18 0 15 13Z",
      "M20 7L19 3M25 6V2M30 7L33 3M10 19Q21 18 32 11L39 8M18 18Q27 22 30 39M22 24L17 30M26 28L34 24",
      "M11 24Q13 30 21 34",
    ],
    "Water & heat": [
      "#70d8e0",
      "M20 5C9 5 4 16 5 27C5 40 17 45 23 38C27 33 20 29 22 24C23 21 30 19 29 13Q28 6 20 5Z M39 12Q28 24 34 28C40 33 48 27 43 20Z",
      "M15 14Q15 19 21 21L30 26Q31 29 31 44M13 24L21 21M15 31L21 25",
      "M10 28Q7 16 17 10",
    ],
    Movement: [
      "#e9c693",
      "M28 3L20 14C17 16 12 15 11 19C9 24 16 28 21 25C27 28 32 24 30 19L29 16L38 8ZM8 26Q9 34 15 33L28 46L34 40L21 28Q16 31 8 26M34 17Q28 22 33 27Q39 27 37 21Z",
      "M16 19Q22 19 24 23M27 14L32 6M25 38L19 32",
      "M22 16L30 6",
    ],
  };
  const [color, body, path, highlight] = art[subject];
  return (
    <svg
      viewBox="0 0 48 48"
      width="36"
      height="36"
      aria-hidden="true"
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={body} stroke={color} fill={color} fillOpacity=".4" />
      <path stroke={color} d={path} />
      <path d={highlight} stroke="#fff" opacity=".7" />
    </svg>
  );
}
