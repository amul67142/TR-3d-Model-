// Trident Lake Park. Only facts confirmed from the approved drawings and Trident's own renders
// are stated here; address, RERA and location still have to come from Trident Realty.
// The previous Parktown content is kept in backup-2026-12-01-parktown/project.parktown.ts.txt.

export const project = {
  name: "Trident Lake Park",
  tagline: "Residences by Trident Realty",
  city: "Location to be confirmed",
  address: ["Address to be confirmed by Trident Realty"],
  phone: "+91 702 603 5000",
  email: "care@tridentrealty.co.in",
  overview:
    "Trident Lake Park is a group housing project of four residential towers rising 40 floors around landscaped central courts. All four towers offer 3 BHK residences, with four homes per floor. The top three floors of every wing form a triplex penthouse with its own private rooftop pool. Residents share a main club and a sports club.",
  rera: {
    project: "Trident Lake Park",
    number: "To be added",
    website: "https://haryanarera.gov.in",
    developer: "To be confirmed",
  },
  status: "Details to be confirmed by Trident Realty.",
  stats: [
    { value: 4, suffix: "", label: "Towers" },
    { value: 40, suffix: "", label: "Floors" },
    { value: 3, suffix: " BHK", label: "Residences" },
    { value: 4, suffix: " per tower", label: "Triplex penthouses" },
  ] as { value: number; prefix?: string; suffix: string; label: string }[],
  amenities: [
    { label: "Green & open area", icon: "/trident/amenities/a1.jpg" },
    { label: "Main club", icon: "/trident/amenities/a2.png" },
    { label: "Sports club & courts", lucide: "Trophy" },
    { label: "Swimming pool", lucide: "Waves" },
    { label: "CCTV Surveillance", lucide: "Cctv" },
    { label: "Power Backup", lucide: "Zap" },
  ],
  highlights: [
    { label: "Four towers of 40 floors", lucide: "Building2" },
    { label: "Triplex penthouses with private rooftop pools", lucide: "Waves" },
    { label: "Landscaped central courts and water garden", lucide: "Trees" },
    { label: "Main club and sports club", lucide: "Trophy" },
    { label: "Four homes per floor", lucide: "Layers" },
  ] as { label: string; icon?: string; lucide?: string }[],
  // To be added once the address is confirmed.
  location: [] as { group: string; lucide: string; items: string[] }[],
  gallery: [
    { src: "/lakepark/front.jpg", alt: "The four towers at dusk" },
    { src: "/lakepark/arrival.jpg", alt: "Arrival court and entrance" },
    { src: "/lakepark/clubhouse.jpg", alt: "Main club" },
    { src: "/lakepark/amenity-water-garden.jpg", alt: "Water garden" },
    { src: "/lakepark/courts.jpg", alt: "Sports courts" },
    { src: "/lakepark/lake.jpg", alt: "Towers by the lake" },
  ],
  faqs: [
    {
      q: "What is Trident Lake Park?",
      a: "A group housing project by Trident Realty: four residential towers of 40 floors with 3 BHK residences and triplex penthouses.",
    },
    {
      q: "What are the penthouses like?",
      a: "Each wing is topped by a triplex penthouse over the 38th, 39th and 40th floors, with a private rooftop pool for the owner's use only.",
    },
    {
      q: "What payment plans are available?",
      a: "Time & Development Linked Plan and Down Payment Plan.",
    },
    {
      q: "Where is Trident Lake Park located, and what is its RERA number?",
      a: "The address and RERA registration will be added here once confirmed by Trident Realty.",
    },
  ],
};
