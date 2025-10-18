import { useEffect, useState } from "react";
import api from "../lib/api";

export default function HealthBadge() {
  const [health, setHealth] = useState("LOADING");
  const [ping, setPing] = useState("");

  useEffect(() => {
    api
      .get("/actuator/health")
      .then((r) => setHealth(r?.data?.status || "DOWN"))
      .catch(() => setHealth("DOWN"));
    api
      .get("/api/ping")
      .then((r) => setPing(String(r.data)))
      .catch(() => setPing(""));
  }, []);

  const color = health === "UP" ? "green" : health === "DOWN" ? "red" : "gray";
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <span style={{ color }}>Health: {health}</span>
      <span>Ping: {ping || "N/A"}</span>
    </div>
  );
}
