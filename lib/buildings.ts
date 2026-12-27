// One sign colour per building. All pass WCAG AA contrast with white text.
const COLOURS = ["#0a5c9e", "#a83c17", "#1c6b3a", "#8a5a00", "#8c1d4f", "#0b6470"];
const KNOWN = [
  "Central Library",
  "Computer Science Block",
  "Engineering Block",
  "Business Block",
  "Student Centre",
  "Academic Block II",
];

export function buildingColour(name = ""): string {
  const known = KNOWN.indexOf(name);
  const index = known >= 0 ? known : [...name].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  return COLOURS[index % COLOURS.length];
}

/** Groups items by building, keeping the order in which buildings first appear. */
export function byBuilding<T extends { building: string }>(items: T[]): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const item of items) groups.set(item.building, [...(groups.get(item.building) ?? []), item]);
  return [...groups];
}
