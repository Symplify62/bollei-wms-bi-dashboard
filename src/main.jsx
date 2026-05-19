import React from "react";
import { createRoot } from "react-dom/client";
import BolleiWmsDashboard from "./App.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BolleiWmsDashboard />
  </React.StrictMode>,
);
