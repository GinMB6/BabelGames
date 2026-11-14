
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

import "./styles/global.css";
import "./styles/detalle.css";
import "./styles/auth.css";
import "./styles/carrito.css";
import "./styles/biblioteca.css";
import "./styles/checkout.css";
import "./styles/perfil.css";

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
