import { useCallback, useEffect, useRef, useState } from "react";
import "../../css/game.css";
import backImage from "../../images/back-pic.jpg";
import cardImage1 from "../../images/front-pic1.jpg";
import cardImage2 from "../../images/front-pic2.jpg";
import cardImage3 from "../../images/front-pic3.jpg";
import cardImage4 from "../../images/front-pic4.jpg";
import cardImage5 from "../../images/front-pic5.jpg";
import cardImage6 from "../../images/front-pic6.jpg";
import cardImage7 from "../../images/front-pic7.jpg";
import cardImage8 from "../../images/front-pic8.jpg";

const cardTypes = [
  cardImage1,
  cardImage2,
  cardImage3,
  cardImage4,
  cardImage5,
  cardImage6,
  cardImage7,
  cardImage8,
].map((image, index) => ({
  pairId: index + 1,
  name: `Card ${index + 1}`,
  image,
}));

function createDeck() {
  const cards = cardTypes.flatMap((card) => [card, card]);
  const deck = cards.map((card, cardId) => ({ ...card, cardId }));

  for (let index = deck.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [deck[index], deck[randomIndex]] = [deck[randomIndex], deck[index]];
  }
  return deck;
}

function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function GamePage() {
  const [cards, setCards] = useState(createDeck);
  const [revealedIds, setRevealedIds] = useState([]);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [boardLocked, setBoardLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [recordMessage, setRecordMessage] = useState("");
  const startTimeRef = useRef(null);
  const mismatchTimeoutRef = useRef(null);
  const playAgainRef = useRef(null);

  const resetGame = useCallback(() => {
    window.clearTimeout(mismatchTimeoutRef.current);
    mismatchTimeoutRef.current = null;
    startTimeRef.current = null;
    setCards(createDeck());
    setRevealedIds([]);
    setMatchedPairs([]);
    setBoardLocked(false);
    setMoves(0);
    setElapsedSeconds(0);
    setTimerRunning(false);
    setGameWon(false);
    setRecordMessage("");
  }, []);

  useEffect(() => {
    if (!timerRunning) return undefined;

    const timerId = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 250);
    return () => window.clearInterval(timerId);
  }, [timerRunning]);

  useEffect(() => {
    if (gameWon) playAgainRef.current?.focus();
  }, [gameWon]);

  useEffect(() => {
    if (!gameWon) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") resetGame();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [gameWon, resetGame]);

  useEffect(
    () => () => {
      window.clearTimeout(mismatchTimeoutRef.current);
    },
    [],
  );

  function finishGame(finalMoves, finalSeconds) {
    setElapsedSeconds(finalSeconds);
    setTimerRunning(false);
    setGameWon(true);

    try {
      const previousBest = Number(window.localStorage.getItem("memory-best-moves")) || null;
      if (previousBest === null || finalMoves < previousBest) {
        window.localStorage.setItem("memory-best-moves", String(finalMoves));
        setRecordMessage("New personal best!");
      } else {
        setRecordMessage(`Personal best: ${previousBest} moves`);
      }
    } catch (error) {
      console.error("Could not save your personal best:", error);
    }
  }

  function selectCard(card) {
    if (
      boardLocked ||
      gameWon ||
      matchedPairs.includes(card.pairId) ||
      revealedIds.includes(card.cardId)
    ) {
      return;
    }

    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now();
      setTimerRunning(true);
    }

    if (revealedIds.length === 0) {
      setRevealedIds([card.cardId]);
      return;
    }

    const firstCard = cards.find((item) => item.cardId === revealedIds[0]);
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    if (firstCard.pairId === card.pairId) {
      const nextMatchedPairs = [...matchedPairs, card.pairId];
      setMatchedPairs(nextMatchedPairs);
      setRevealedIds([]);

      if (nextMatchedPairs.length === cardTypes.length) {
        const finalSeconds = Math.floor((Date.now() - startTimeRef.current) / 1000);
        finishGame(nextMoves, finalSeconds);
      }
      return;
    }

    setRevealedIds([firstCard.cardId, card.cardId]);
    setBoardLocked(true);
    mismatchTimeoutRef.current = window.setTimeout(() => {
      setRevealedIds([]);
      setBoardLocked(false);
      mismatchTimeoutRef.current = null;
    }, 1200);
  }

  return (
    <>
      <main className="game-shell">
        <header className="game-header">
          <a className="home-link" href="./index.html" aria-label="Back to home">
            ← Home
          </a>
          <div className="stats" aria-label="Game statistics">
            <p>
              <span>Time</span>
              <strong>{formatTime(elapsedSeconds)}</strong>
            </p>
            <p>
              <span>Moves</span>
              <strong>{moves}</strong>
            </p>
          </div>
          <button id="reset-btn" type="button" onClick={resetGame}>
            New Game
          </button>
        </header>

        <div className="cards" aria-label="Memory cards">
          {cards.map((card) => {
            const isRevealed = revealedIds.includes(card.cardId);
            const isMatched = matchedPairs.includes(card.pairId);
            return (
              <button
                className={`card${isRevealed ? " flip-card" : ""}${isMatched ? " match" : ""}`}
                disabled={isMatched}
                key={card.cardId}
                type="button"
                aria-label={
                  isMatched ? `${card.name}, matched` : isRevealed ? card.name : "Hidden card"
                }
                onClick={() => selectCard(card)}
              >
                <img
                  className="card-img"
                  src={isRevealed || isMatched ? card.image : backImage}
                  alt={isRevealed || isMatched ? card.name : ""}
                  draggable="false"
                />
              </button>
            );
          })}
        </div>
      </main>

      <div
        className={`modal${gameWon ? " modal-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!gameWon}
        aria-labelledby="modal-title"
      >
        <div className="modal-container">
          <div className="win-icon" aria-hidden="true">
            🏆
          </div>
          <p className="modal-eyebrow">All pairs matched</p>
          <h2 className="modal-title" id="modal-title">
            Brilliant!
          </h2>
          <div className="result-grid" aria-label="Your results">
            <p className="result-item">
              <span>Time</span>
              <strong>{formatTime(elapsedSeconds)}</strong>
            </p>
            <p className="result-item">
              <span>Moves</span>
              <strong>{moves}</strong>
            </p>
          </div>
          <p className="modal-record" aria-live="polite">
            {recordMessage}
          </p>
          <button
            className="button"
            id="play-again"
            ref={playAgainRef}
            type="button"
            onClick={resetGame}
          >
            Play Again
          </button>
        </div>
      </div>
    </>
  );
}
