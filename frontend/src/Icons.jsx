// Small line icons, drawn as SVG so we don't need an icon library
const PATHS = {
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "M6 6l12 12M18 6 6 18",
  details: "M4 5h16v14H4zM8 10h8M8 14h5",
  score: "M4 18a9 9 0 1 1 16 0M12 14l4-5",
  money: "M7 5h10M7 9h10M7 5h3a4 4 0 0 1 0 8H7l7 7",
  sliders: "M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  save: "M6 3h12v18l-6-4-6 4z",
};

export function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>
  );
}

// The logo: a score going up
export function Logo() {
  return (
    <svg className="logo" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" />
      <path d="M7 22l6-7 4 4 8-10M19 9h6v6" />
    </svg>
  );
}

export function SectionTitle({ icon, children }) {
  return <h2 className="section-title"><span className="badge"><Icon name={icon} /></span>{children}</h2>;
}
