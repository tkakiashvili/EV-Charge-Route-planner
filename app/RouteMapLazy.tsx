"use client";

import dynamic from "next/dynamic";

// Leaflet needs the browser (window), so the map is not prerendered.
// The placeholder fills the same box while the map loads.
const RouteMapLazy = dynamic(() => import("./RouteMap"), { ssr: false, loading: () => <div className="map map-loading" /> });

export default RouteMapLazy;
