export type CalendarCard = {
  id: string;
  name: string;
  rarity: string;
  window: string;
  tint: string;
  background: string;
};

export const november: CalendarCard = {
  id: "november",
  name: "November",
  rarity: "Uncommon",
  window: "November only",
  tint: "#e7dfb8",
  background: "#342721",
};
export const december: CalendarCard = {
  id: "december",
  name: "December",
  rarity: "Rare",
  window: "December only",
  tint: "#ffe29a",
  background: "#36211b",
};
export const autumn: CalendarCard = {
  id: "season-autumn",
  name: "Autumn",
  rarity: "Mythic",
  window: "September–November",
  tint: "#ffcd9a",
  background: "#402018",
};
export const winter: CalendarCard = {
  id: "season-winter",
  name: "Winter",
  rarity: "Epic",
  window: "December–February",
  tint: "#d6e9ff",
  background: "#172942",
};
