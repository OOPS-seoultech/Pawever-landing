import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import App from "./App";
import SeoHead from "./components/SeoHead";

export { SEO_PAGES, SITE_ORIGIN, seoHeadHtml } from "./lib/siteSeo";

export function render(pathname: string) {
  return renderToString(
    <Router ssrPath={pathname}>
      <SeoHead />
      <App />
    </Router>
  );
}
