import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import App from "./App.jsx";
import { store } from "./redux/store.js";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: "#1e1e2e",
              color: "#cdd6f4",
              border: "1px solid rgba(99,102,241,0.3)",
              borderRadius: "12px",
              fontSize: "14px",
            },
            success: { iconTheme: { primary: "#a6e3a1", secondary: "#1e1e2e" } },
            error: { iconTheme: { primary: "#f38ba8", secondary: "#1e1e2e" } },
          }}
        />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
