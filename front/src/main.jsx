import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App.jsx"
import "./index.css"   // ✅ Tailwind loaded here
// Import css files
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

import { startEgpSwap } from "./utils/egpSwap";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

startEgpSwap();