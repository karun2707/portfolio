export interface Principle {
  n: string;
  title: string;
  body: string;
  detail: string[];
}

export const principles: Principle[] = [
  {
    n: "01",
    title: "Understand",
    body: "Understand the problem before choosing the technology.",
    detail: ["Read the constraints first", "Name the real user and the real failure", "Defer tooling opinions"],
  },
  {
    n: "02",
    title: "Architect",
    body: "Build with structure, scalability, and maintainability in mind.",
    detail: ["Clear boundaries between modules", "Data models before screens", "Design for the second developer"],
  },
  {
    n: "03",
    title: "Engineer",
    body: "Focus on thoughtful implementation and attention to detail.",
    detail: ["Small, legible units", "Types as documentation", "Edge cases are the product"],
  },
  {
    n: "04",
    title: "Refine",
    body: "Test, optimize, and continuously improve.",
    detail: ["Measure before optimising", "Tests protect intent", "Delete what no longer earns its place"],
  },
  {
    n: "05",
    title: "Deliver",
    body: "Turn ideas into useful, dependable software.",
    detail: ["Ship the useful slice", "Document what was decided", "Dependable beats clever"],
  },
];
