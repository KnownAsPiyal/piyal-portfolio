"use client";

import { useEffect, useState } from "react";

// shortcut: fixed to Dhaka; make it a setting if you move
const ZONE = "Asia/Dhaka";
const CITY = "Dhaka";

/** Live local time in the header, so visitors see when you're likely to reply. */
export default function LocalTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  if (!now) return <span className="local-time" />; // rendered after mount, so server and browser HTML match
  const [h, m] = now.toLocaleTimeString("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit" }).split(":");
  return (
    <span className="local-time" title={`My local time in ${CITY}`}>
      {CITY} {h}
      <span className="blink">:</span>
      {m} <span className="tz">GMT+6</span>
    </span>
  );
}
