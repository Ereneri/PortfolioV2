// The hero name in block letters: the one decorative element on the site. Plain text sized
// by CSS (.name-art), so it needs no script. Screen readers get the real name.
const EREN = `███████╗██████╗ ███████╗███╗   ██╗
██╔════╝██╔══██╗██╔════╝████╗  ██║
█████╗  ██████╔╝█████╗  ██╔██╗ ██║
██╔══╝  ██╔══██╗██╔══╝  ██║╚██╗██║
███████╗██║  ██║███████╗██║ ╚████║
╚══════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═══╝`;
const ERISGEN = `███████╗██████╗ ██╗███████╗ ██████╗ ███████╗███╗   ██╗
██╔════╝██╔══██╗██║██╔════╝██╔════╝ ██╔════╝████╗  ██║
█████╗  ██████╔╝██║███████╗██║  ███╗█████╗  ██╔██╗ ██║
██╔══╝  ██╔══██╗██║╚════██║██║   ██║██╔══╝  ██║╚██╗██║
███████╗██║  ██║██║███████║╚██████╔╝███████╗██║ ╚████║
╚══════╝╚═╝  ╚═╝╚═╝╚══════╝ ╚═════╝ ╚══════╝╚═╝  ╚═══╝`;

export default function NameArt() {
  return (
    <h1 className="hero-name">
      <span className="sr-only">Eren Erisgen</span>
      <span className="name-art" aria-hidden="true">
        <span>{EREN}</span>
        <span>{ERISGEN}</span>
      </span>
    </h1>
  );
}
