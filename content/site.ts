// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE to change what your website says.
//  Everything on the site (name, links, about, experience,
//  projects) comes from here. You don't need to touch the
//  page code to update your content.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "your name",
  tagline: "student · builder · tinkerer",
  location: "Waterloo, Ontario",
  // One or two sentences shown big at the top of the homepage.
  intro:
    "i build things for the web and for the real world. currently studying at the university of waterloo.",

  // Links in the header. Add, remove or reorder freely.
  links: [
    { label: "email", href: "mailto:you@example.com" },
    { label: "github", href: "https://github.com/your-username" },
    { label: "linkedin", href: "https://www.linkedin.com/in/your-username" },
    { label: "resume", href: "/resume.pdf" }, // put resume.pdf in /public
  ],

  // Short bullet points about you.
  about: [
    "studying something at the university of waterloo",
    "interested in robotics, systems and design",
    "currently learning next.js by building this site",
  ],

  // Jobs, clubs, awards — newest first.
  experience: [
    {
      role: "software intern",
      org: "some company",
      when: "summer 2026",
      note: "worked on the thing that does the stuff.",
    },
    {
      role: "member",
      org: "a design team",
      when: "2025 – now",
      note: "built firmware for a robot.",
    },
  ],

  // A quote or sign-off at the bottom (set to "" to hide it).
  footerQuote: "“make it work, make it right, make it fast.” — kent beck",
};

// ─────────────────────────────────────────────────────────────
//  PROJECTS
//  Each project gets a card on the homepage AND its own page at
//  /projects/<slug>. To add one, copy a block and change it.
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
    tags: ["typescript", "next.js"],
    highlights: [
      "what problem it solves",
      "the most impressive technical bit",
      "a number: users, speed, accuracy…",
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
    tags: ["c++", "embedded", "robotics"],
    highlights: [
      "designed the control loop",
      "ran on a $5 microcontroller",
      "won something, maybe",
    ],
    image: "",
    body: ["Describe the project here."],
  },
];
