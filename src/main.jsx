import { createRoot } from "react-dom/client";
import HomePage from "./pages/HomePage.jsx";
import GamePage from "./pages/GamePage.jsx";
import "../css/base.css";

const isGamePage = document.body.dataset.page === "game";
const Page = isGamePage ? GamePage : HomePage;
const stylesheet = isGamePage ? import("../css/game.css") : import("../css/index.css");

stylesheet.then(() => {
  createRoot(document.getElementById("root")).render(<Page />);
});
