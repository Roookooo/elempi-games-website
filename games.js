// Studio game catalogue.
// Add future ELEMPI Games releases to this array to render them automatically.
export const GAMES = [
  {
    id: "elempi-kingdoms",
    title: "Elempi Kingdoms",
    featured: true,
    status: "Public Alpha",
    playUrl: "https://elempigames.com/kingdoms/",
    ctaLabel: "Play Alpha",
    summary: "Start with a tent and a worn axe. Rebuild Finn’s cabin, gather three companions and turn your island into a kingdom at your own pace.",
  },
  {
    id: "wood-splitting-asmr",
    title: "Wood Splitting ASMR",
    featured: false,
    status: "Coming soon to Google Play",
    playUrl: null,
    ctaLabel: "Play Now",
    summary:
      "Escape into a peaceful woodland retreat. Split realistic firewood, discover the secrets of different wood species, upgrade your axe and enjoy the satisfying sounds of nature.",
    screenshot: {
      webp: "assets/wood-splitting-gameplay.webp",
      fallback: "assets/wood-splitting-gameplay.jpg",
      width: 720,
      height: 1280,
      alt: "Authentic gameplay screenshot of Wood Splitting ASMR showing a sunlit rustic woodshed, an axe poised above a split spruce log on a chopping block, and wood chips scattered on the forest floor.",
    },
    highlights: [
      {
        title: "Relaxing ASMR gameplay",
        detail: "Tactile, unhurried wood splitting designed for calm focus and satisfying audio.",
      },
      {
        title: "Realistic wood splitting",
        detail: "Organic fractures, natural grain checks, knots, and stacked firewood physics.",
      },
      {
        title: "Skill-based mechanics",
        detail: "Rotate each round, read the end grain, and align every strike with natural cracks.",
      },
      {
        title: "Axe progression",
        detail: "Unlock new wood species, upgrade axes, and expand your woodland shelter.",
      },
      {
        title: "Dynamic woodland atmosphere",
        detail: "Shifting daylight, lantern warmth at dusk, and gentle forest weather.",
      },
    ],
  },
];
