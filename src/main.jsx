import { createRoot } from "react-dom/client";
import "@fontsource-variable/stix-two-text/wght.css";
import "@fontsource-variable/stix-two-text/wght-italic.css";
import App from "./App.jsx";
import "./index.css";

/* Case study pages set data-case on <body>; the home page does not */
createRoot(document.getElementById("root")).render(<App caseId={document.body.dataset.case} />);
