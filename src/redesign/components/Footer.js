import { GithubLogo, LinkedinLogo } from "@phosphor-icons/react";
import { NewTab } from "./Bits";

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <span suppressHydrationWarning>&copy; {new Date().getFullYear()} Eren Erisgen</span>
        <ul className="foot-links">
          <li>
            <a href="https://github.com/Ereneri" target="_blank" rel="noopener noreferrer"><GithubLogo aria-hidden="true" />GitHub<NewTab /></a>
          </li>
          <li>
            <a href="https://www.linkedin.com/in/eren-erisgen/" target="_blank" rel="noopener noreferrer"><LinkedinLogo aria-hidden="true" />LinkedIn<NewTab /></a>
          </li>
          <li>
            <a href="https://github.com/Ereneri/PortifolioV2" target="_blank" rel="noopener noreferrer">Source<NewTab /></a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
