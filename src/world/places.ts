import {
  CodeXml,
  UserRound,
  Telescope,
  Rocket,
  SatelliteDish,
} from "lucide-react";
export const icons = [UserRound, Rocket, Telescope, CodeXml, SatelliteDish];
export const colors = ["#bfadff", "#ff9f89", "#7ce1ff", "#eea1ff", "#74f2c7"];
export const names = [
  "About me",
  "Experience",
  "Projects",
  "Skills",
  "Contact",
];
export const hashes = ["about", "experience", "work", "skills", "contact"];
export function islands(tall: boolean) {
  const w = tall ? 4.55 : 8.45,
    z = tall ? 13.35 : 6;
  return [
    { x: 0, z: 0, r: 4.32, angle: -0.28, h: 3.81 },
    {
      x: -w + (tall ? 0 : 0.64),
      z: -z + (tall ? 0 : 0.69),
      r: 3.5,
      angle: 0.45,
      h: 4.95,
    },
    { x: w, z: -z + 0.65, r: 3.84, angle: -0.48, h: 4.24 },
    { x: -w - 0.42, z: z + 0.36, r: 3.65, angle: 0.4, h: 4.65 },
    { x: w + 0.25, z: z + 0.76, r: 3.43, angle: -0.4, h: 4.0 },
  ];
}
export type Island = ReturnType<typeof islands>[number];
