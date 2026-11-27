// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE to change what your website says.
//  Everything on the site (name, links, about, projects) comes from here. You don't need to touch the
//  page code to update your content.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Your Name",
  tagline: "Student, builder, tinkerer.",
  location: "Waterloo, ON", // where you are now

  // Your hometowns: shown at the top of the home page, on the About tab
  // and in the footer. Icon names are listed in app/components/Icon.tsx.
  hometowns: [
    {
      place: "Vancouver, BC",
      badge: "maple",
      icons: ["mountains", "bridge", "rain"],
      note: "Mountains, ocean and a lot of rain. Write a line about home here.",
    },
    {
      place: "Hong Kong",
      badge: "bauhinia",
      icons: ["junk", "tram", "dimsum"],
      note: "Harbour lights, ding dings and dim sum. Write a line about home here.",
    },
  ] as const,
  // One or two sentences shown under your name on the home page.
  intro:
    "I build things for the web and for the real world. Currently studying at the University of Waterloo.",
  // Small caption under the skyline art (set to "" to hide it).
  artCaption: "Victoria Harbour, 香港 · rendered in 0s and 1s",

  // Social links, shown on the home page and in the footer.
  links: [
    { label: "Email", href: "mailto:you@example.com" },
    { label: "GitHub", href: "https://github.com/your-username" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/your-username" },
    { label: "Resume", href: "/resume.pdf" }, // put resume.pdf in /public
  ],

  // The About tab. Each string is a paragraph.
  about: [
    "Write a few sentences about yourself here: where you're from, what you study, and what you like to build.",
    "Add as many paragraphs as you like.",
  ],
  // Quick facts shown as a list on the About tab.
  facts: [
    "Studying something at the University of Waterloo",
    "Interested in robotics, systems and design",
    "Currently learning Next.js by building this site",
  ],
};

// ─────────────────────────────────────────────────────────────
//  PROJECTS
//  Each project gets a card on the Projects tab AND its own page
//  at /projects/<slug>. To add one, copy a block and change it.
//  Images go in /public/projects/ (e.g. "/projects/robot.jpg").
//  Leave image as "" if you don't have one yet.
// ─────────────────────────────────────────────────────────────

export type Project = {
  slug: string; // used in the URL, lowercase-with-dashes
  title: string;
  summary: string; // one line for the card
  year: string;
  tags: string[];
  highlights: string[]; // 3–5 bullet points
  image: string;
  link?: string; // optional: github / demo link
  body: string[]; // paragraphs for the project's own page
};

export const projects: Project[] = [
  {
    slug: "project-one",
    title: "Project One",
    summary: "A short sentence about what this project is.",
    year: "2026",
    tags: ["TypeScript", "Next.js"],
    highlights: [
      "What problem it solves",
      "The most impressive technical bit",
      "A number: users, speed, accuracy…",
    ],
    image: "",
    link: "https://github.com/your-username/project-one",
    body: [
      "Write a few paragraphs here explaining the project: why you built it, how it works, and what you learned.",
      "Each string in this list becomes its own paragraph.",
    ],
  },
  {
    slug: "project-two",
    title: "Project Two",
    summary: "Another project, maybe hardware this time.",
    year: "2025",
    tags: ["C++", "Embedded", "Robotics"],
    highlights: [
      "Designed the control loop",
      "Ran on a $5 microcontroller",
      "Won something, maybe",
    ],
    image: "",
    body: ["Describe the project here."],
  },
];
