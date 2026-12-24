import { useEffect, useState } from "react";
import { Icon, Logo } from "./Icons";

const LINKS = [
  ["#details", "My details"],
  ["#score", "My score"],
  ["#pay-first", "Pay first"],
  ["#try", "Try changes"],
  ["#dates", "Pay dates"],
  ["#save", "Save"],
];

export default function TopBar({ viewOnly }) {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || "light");

  const [menuOpen, setMenuOpen] = useState(false); // the menu button only shows on phones

  useEffect(() => {
    const closeOnEscape = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  function switchTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch { /* storage can be blocked */ }
    setTheme(next);
  }

  return (
    <header className="top-bar">
      <div className="top-bar-inner">
        <a className="brand" href="/"><Logo />ScoreSave</a>
        <button className="bar-button theme-button" onClick={switchTheme} title={theme === "dark" ? "Light mode" : "Dark mode"}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
          <Icon name={theme === "dark" ? "sun" : "moon"} />
        </button>
        <button className="bar-button menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}
          aria-controls="menu" aria-label={menuOpen ? "Close menu" : "Open menu"}>
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
        <nav id="menu" className={menuOpen ? "open" : ""} aria-label="Sections">
          {LINKS.filter(([id]) => !(viewOnly && id === "#details")).map(([id, name]) => (
            <a key={id} href={id} onClick={() => setMenuOpen(false)}>{viewOnly && id === "#save" ? "Progress" : name}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}
