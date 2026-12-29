import { createRoot } from "react-dom/client";
import Body from "../../app/body/Body";
import "../pulse/style.css";
import "./style.css";
import "./expanded.css";
import { warmBody } from "../../app/body/anatomy";
if (!location.search) warmBody();
createRoot(document.getElementById("root")!).render(<Body />);
