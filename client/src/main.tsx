import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import SeoHead from "./components/SeoHead";
import "./index.css";

if (
  import.meta.env.DEV &&
  import.meta.env.VITE_ADMIN_REVIEW_MODE === "true" &&
  ["localhost", "127.0.0.1"].includes(location.hostname)
) {
  sessionStorage.setItem("pawever.admin.accessToken", "local-review-only");
}

const root = document.getElementById("root")!;
const app = (
  <>
    <SeoHead />
    <App />
  </>
);

if (root.dataset.prerenderPath === window.location.pathname) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
