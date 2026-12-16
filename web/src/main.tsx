import { createRoot } from "react-dom/client";
import { App } from "./components/app/app";
import { appProps } from "./components/app/sample";
import "./index.css";

void appProps(import.meta.env.VITE_API).then((props) => {
  createRoot(document.getElementById("root")!).render(<App {...props} />);
});
