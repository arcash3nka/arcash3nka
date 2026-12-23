// Все цвета двух тем. Поменял здесь, поменялось во всех картинках.

export const THEMES = {
  dark: {
    ink: "#f0f6fc", muted: "#9aa4b2", button: "#d6d0ff", buttonInk: "#14113c", soft: "#1a1740", iconInk: "#f1eeff",
    sky: ["#130e42", "#171250", "#1f1963", "#2a2278", "#332a86"],
    cloud: "78,68,172", cloudAlpha: 0.5, glyph: "214,208,255", mark: "205,200,255", markAlpha: 0.3, edge: 1.25,
    ridges: ["#6459d8", "#5147b4", "#433a92", "#352d6e", "#282152"], ridgesDeep: ["#4a40a8", "#362e84", "#2c2568", "#221b50", "#130e3e"],
    water: ["#1a1450", "#30298a", "#3b3496"],
    light: "#f4f1ff", lightShade: "#aca4e6", glow: "205,200,222", glowAlpha: 0.62, shine: "150,142,205", shineInk: "255,255,255",
    word: ["#6a5ff0", "#7a72ff", "#8a8cff", "#74b4ff", "#5fd6fa", "#a8f0ff", "#ffffff", "#ffd6f0", "#ff9ad0", "#ff6a94", "#ff6a4c", "#ff9a3c", "#ffd24a"],
    levels: ["rgba(255,255,255,.09)", "#4a5be0", "#35a8f5", "#ff7db4", "#ffc04a"],
    moon: { now: "#ffd24a", past: "#d6d0ff", next: "#4a4480", shade: "#1e1b3d" },
    night: true,
  },
  light: {
    ink: "#14113c", muted: "#57536f", button: "#1d1470", buttonInk: "#ffffff", soft: "#efedfb", iconInk: "#14113c",
    sky: ["#706bca", "#7b73c9", "#9385c6", "#b5a0c2", "#cdaebb"],
    cloud: "232,190,212", cloudAlpha: 0.62, glyph: "255,240,248", mark: "40,25,70", markAlpha: 0.34, edge: 1.12,
    ridges: ["#ecbfc4", "#cfa9cd", "#a894c9", "#83a2c0", "#5a7c98"], ridgesDeep: ["#cf9fa6", "#a883a6", "#8a78a8", "#6b86a4", "#3d566f"],
    water: ["#4b5f80", "#64709a", "#8c78ab"],
    light: "#fce7bb", lightShade: "#fce7bb", glow: "238,216,176", glowAlpha: 0.85, shine: "190,180,150", shineInk: "255,240,200",
    word: ["#14113c", "#1d1470", "#2a1a8c", "#3a1fa8", "#4d1fb4", "#6a1fae", "#9a249c", "#c92e80", "#ee4460", "#ff6244", "#ff8a3c", "#ffc04a", "#ffe9a0"],
    levels: ["rgba(255,255,255,.24)", "#4d1fb4", "#b0268c", "#ff5a48", "#ffe28a"],
    moon: { now: "#ff6a3c", past: "#1d1470", next: "#c3bee0", shade: "#eceaf6" },
    night: false,
  },
};
