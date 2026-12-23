import "../../css/index.css";

export default function HomePage() {
  return (
    <main className="container">
      <h1 id="title">Memory Game</h1>
      <p className="subtitle">Find all 8 matching pairs.</p>
      <a className="play-button" href="./game.html">
        Start Playing
      </a>
    </main>
  );
}
