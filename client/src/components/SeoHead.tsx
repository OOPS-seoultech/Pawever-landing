import { useEffect } from "react";
import { useLocation } from "wouter";
import { seoHeadHtml } from "@/lib/siteSeo";

export default function SeoHead() {
  const [location] = useLocation();
  useEffect(() => {
    document.head
      .querySelectorAll("[data-pawever-seo]")
      .forEach(node => node.remove());
    document.head.insertAdjacentHTML("beforeend", seoHeadHtml(location));
  }, [location]);
  return null;
}
