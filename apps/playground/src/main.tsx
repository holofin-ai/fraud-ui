import React from "react";
import { createRoot } from "react-dom/client";
import "@holofin/fraud-react/styles.css";
import "./playground.css";
import { App } from "./App.js";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
