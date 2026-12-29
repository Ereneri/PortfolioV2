import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { List, X } from "@phosphor-icons/react";

const LINKS = [
  ["Home", "/"],
  ["Projects", "/projects"],
  ["About", "/about"],
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const btn = useRef(null);
  const menu = useRef(null);
  const { pathname } = useLocation();

  // close the mobile menu on navigation
  useEffect(() => setOpen(false), [pathname]);

  // mobile menu: focus moves in, main goes inert, Escape closes and focus returns
  useEffect(() => {
    const main = document.getElementById("main");
    if (!open) {
      main?.removeAttribute("inert");
      return undefined;
    }
    main?.setAttribute("inert", "");
    menu.current?.querySelector("a")?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      main?.removeAttribute("inert");
    };
  }, [open]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <div className="wrap nav-in">
          <Link className="brand" to="/">
            ereneri<span className="dim">.dev</span>
          </Link>
          <div className="nav-right">
            <nav aria-label="Main">
              <ul className="nav-links">
                {LINKS.map(([name, to]) => (
                  <li key={to}>
                    <NavLink className="nav-link" to={to} end={to === "/"}>{name}</NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <button
              ref={btn}
              type="button"
              className="icon-btn menu-btn"
              aria-expanded={open}
              aria-controls="mnav"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X aria-hidden="true" /> : <List aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>
      <nav ref={menu} className="mnav" id="mnav" aria-label="Mobile" hidden={!open}>
        {LINKS.map(([name, to]) => (
          <NavLink key={to} to={to} end={to === "/"}>{name}</NavLink>
        ))}
      </nav>
    </>
  );
}
