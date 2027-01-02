"use client";

import { useEffect } from "react";
import { CertsLive } from "./certs/Certs";
import { Chat } from "./chat/Chat";
import { enquiriesDb, site } from "./content";
import { Install } from "./install/Install";
import { portfolioMarkup } from "./markup";
import { initPortfolio } from "./runtime";
import "./portfolio.css";

const html = portfolioMarkup(site);

export function PortfolioPage() {
  useEffect(() => {
    initPortfolio({
      name: site.name,
      firstName: site.firstName,
      email: site.email,
      colourPortrait: site.portrait?.reveal ?? null,
      enquiries: enquiriesDb,
    });
  }, []);

  // The runtime drives this markup directly (layers, canvases, springs), so React renders it once and leaves it alone.
  return (
    <>
      <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />
      <CertsLive />
      <Chat />
      <Install />
    </>
  );
}
