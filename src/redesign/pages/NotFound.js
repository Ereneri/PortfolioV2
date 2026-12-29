import { Link } from "react-router-dom";
import { ArrowLeft } from "@phosphor-icons/react";

export default function NotFound() {
  return (
    <section className="wrap page-head section" aria-labelledby="nf">
      <p className="t-meta">Error 404</p>
      <h1 className="t-title" id="nf">Page not found</h1>
      <p className="t-body">That page doesn't exist, or it moved.</p>
      <Link className="link" to="/"><ArrowLeft aria-hidden="true" /> Back to home</Link>
    </section>
  );
}
