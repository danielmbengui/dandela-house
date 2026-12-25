"use client";

import { Box } from "@mui/material";
import { useEffect, useRef } from "react";

const SDK_SCRIPT_ID = "airbnb-embed-sdk";

function refreshAirbnbEmbeds() {
  const loader = window.AirbnbEmbedLoader;
  if (loader && typeof loader.search === "function") {
    loader.search();
  }
}

/**
 * Widget Airbnb (même principe que le code fourni par Airbnb : `airbnb-embed-frame` + jssdk).
 * @param {{ listingId: string, sdkOrigin?: string }} props
 */
export default function AirbnbEmbed({
  listingId,
  sdkOrigin = "https://www.airbnb.com",
}) {
  const frameRef = useRef(null);
  const id = String(listingId ?? "").trim();
  const origin = String(sdkOrigin ?? "https://www.airbnb.com").replace(/\/$/, "");

  useEffect(() => {
    if (!id) return;

    const sdkUrl = `${origin}/embeddable/airbnb_jssdk`;

    let script = document.getElementById(SDK_SCRIPT_ID);

    const scheduleSearch = () => {
      refreshAirbnbEmbeds();
      window.setTimeout(refreshAirbnbEmbeds, 400);
      window.setTimeout(refreshAirbnbEmbeds, 1200);
    };

    if (!script) {
      script = document.createElement("script");
      script.id = SDK_SCRIPT_ID;
      script.async = true;
      script.src = sdkUrl;
      script.onload = scheduleSearch;
      document.body.appendChild(script);
    } else if (script.getAttribute("src") !== sdkUrl) {
      script.src = sdkUrl;
      script.onload = scheduleSearch;
    } else {
      scheduleSearch();
    }

    const node = frameRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          scheduleSearch();
        }
      },
      { root: null, threshold: 0.15, rootMargin: "80px" },
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, [id, origin]);

  if (!id) return null;

  return (
    <Box
      ref={frameRef}
      className="airbnb-embed-frame"
      data-id={id}
      data-view="home"
      data-hide-price="true"
      sx={{
        width: "100%",
        minHeight: 280,
        margin: "0 auto",
        "& iframe": { maxWidth: "100%", border: 0 },
      }}
    />
  );
}