import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { RektCycle } from "@/components/game-ai/RektCycle";

const GAMES_ARE_PUBLIC = process.env.PUBLISH_GAME_AI === "1";
const SHOW_AUTOBATTLE = process.env.PUBLISH_AUTOBATTLE !== "0";
const SOURCE_URL =
  "https://github.com/TheGustafson/blog/tree/main/source/game-ai";

export const metadata: Metadata = {
  title: "Game AIs",
  description:
    "Playable browser games: Autobattle, a deterministic tactical auto battler with 65 units across 9 factions, plus seven Rust board-game engines compiled to WebAssembly.",
  robots: GAMES_ARE_PUBLIC
    ? { index: true, follow: true }
    : { index: false, follow: false },
  alternates: GAMES_ARE_PUBLIC ? { canonical: "/games" } : undefined,
};

const games = [
  {
    number: "01",
    title: "Crosshair",
    href: "/games/crosshair",
    note: "Crosshair is a connection game where Red joins top to bottom, Blue joins left to right, and each move sends the opponent to the same row or column. Choose AlphaZero PUCT, UCT, or alpha-beta search.",
    preview: "crosshair",
  },
  {
    number: "02",
    title: "Ultimate Tic-Tac-Toe",
    href: "/games/tic-tac-toe",
    note: "Ultimate Tic-Tac-Toe is played across nine boards, and each move normally routes the opponent to the matching board. Choose PUCT, UCT, or alpha-beta search and one of six strengths.",
    preview: "ultimate-tic-tac-toe",
  },
  {
    number: "03",
    title: "Connect Four",
    href: "/games/connect-four",
    note: "The engine uses alpha-beta, move ordering, and a transposition table. Choose one of six search budgets.",
    preview: "connect-four",
  },
  {
    number: "04",
    title: "Othello",
    href: "/games/othello",
    note: "Choose an alpha-beta strength and evaluator. Stronger levels solve the endgame exactly.",
    preview: "othello",
  },
  {
    number: "05",
    title: "Chess",
    href: "/games/chess",
    note: "Choose an evaluator and strength for iterative-deepening search with quiescence and a transposition table.",
    preview: "chess",
  },
  {
    number: "06",
    title: "Hex",
    href: "/games/hex",
    note: "Hex is a connection game where each player joins a different pair of opposite sides. Choose UCT or UCT-RAVE, one of six strengths, and a board size from 9×9 through 24×24.",
    preview: "hex",
  },
  {
    number: "07",
    title: "Backgammon",
    href: "/games/backgammon",
    note: "The engine generates complete legal checker plays and searches future dice rolls with weighted expectimax. Choose pass-and-play or one of six search budgets.",
    preview: "backgammon",
  },
] as const;

const ultimateMarks = new Map([
  [4, "×"],
  [8, "○"],
  [11, "×"],
  [20, "○"],
  [24, "×"],
  [30, "○"],
  [36, "×"],
  [40, "○"],
  [48, "×"],
  [52, "○"],
  [60, "×"],
  [68, "○"],
  [76, "×"],
]);
const connectFour = new Map([
  [29, "red"],
  [30, "red"],
  [31, "red"],
  [32, "yellow"],
  [33, "yellow"],
  [36, "red"],
  [37, "yellow"],
  [38, "red"],
  [39, "yellow"],
  [40, "yellow"],
]);
const othello = new Map([
  [27, "light"],
  [28, "dark"],
  [35, "dark"],
  [36, "light"],
  [18, "light"],
  [19, "dark"],
]);
const chess = [
  "r", "", "b", "q", "k", "", "", "r",
  "p", "p", "", "", "", "p", "p", "p",
  "", "", "n", "", "p", "n", "", "",
  "", "", "", "p", "P", "", "", "",
  "", "", "B", "", "P", "", "", "",
  "", "N", "", "", "N", "", "", "P",
  "P", "P", "", "", "", "P", "P", "P",
  "R", "", "B", "Q", "K", "", "", "R",
];
const chessRoles: Record<string, string> = {
  p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king",
};

const hexRed = new Set(["3,0", "3,1", "2,2", "2,3", "1,4", "1,5", "0,6"]);
const hexBlue = new Set(["0,1", "1,1", "2,1", "3,2", "4,2", "5,3", "6,3"]);
const crosshairRed = new Set(["6,3", "3,1", "1,3", "2,4", "4,5"]);
const crosshairBlue = new Set(["3,3", "5,3", "3,5", "2,2", "4,2"]);
const backgammonCheckers = [
  { column: 0, side: "top", color: "white", count: 2 },
  { column: 5, side: "top", color: "black", count: 5 },
  { column: 7, side: "top", color: "black", count: 3 },
  { column: 11, side: "top", color: "white", count: 5 },
  { column: 0, side: "bottom", color: "black", count: 2 },
  { column: 5, side: "bottom", color: "white", count: 5 },
  { column: 7, side: "bottom", color: "white", count: 3 },
  { column: 11, side: "bottom", color: "black", count: 5 },
] as const;

function backgammonColumnX(column: number) {
  return column < 6 ? 12 + column * 22.5 : 172 + (column - 6) * 22.5;
}

function hexPreviewCenter(file: number, rank: number) {
  return {
    x: 11 + 10.4 * (file + rank / 2),
    y: 10 + 9 * rank,
  };
}

function hexPreviewPoints(file: number, rank: number) {
  const { x, y } = hexPreviewCenter(file, rank);
  return Array.from({ length: 6 }, (_, index) => {
    const angle = ((-90 + index * 60) * Math.PI) / 180;
    return `${x + 6 * Math.cos(angle)},${y + 6 * Math.sin(angle)}`;
  }).join(" ");
}

function GamePreview({ kind }: { kind: (typeof games)[number]["preview"] }) {
  if (kind === "ultimate-tic-tac-toe") {
    return (
      <svg className="games-index-ultimate-drawing" viewBox="0 0 270 270" aria-hidden="true">
        <rect width="270" height="270" fill="#faf8f1" />
        {[1, 2, 4, 5, 7, 8].map((line) => (
          <g key={line} stroke="#c7beb0" strokeWidth="1">
            <path d={`M ${line * 30} 0 V 270 M 0 ${line * 30} H 270`} />
          </g>
        ))}
        {[90, 180].map((line) => (
          <path key={line} d={`M ${line} 0 V 270 M 0 ${line} H 270`} stroke="#746e63" strokeWidth="2.5" />
        ))}
        {Array.from(ultimateMarks, ([index, mark]) => {
          const x = (index % 9) * 30 + 15;
          const y = Math.floor(index / 9) * 30 + 15;
          return mark === "×" ? (
            <path key={index} d={`M ${x - 7} ${y - 7} l 14 14 M ${x + 7} ${y - 7} l -14 14`} stroke="#315d85" strokeWidth="2.5" strokeLinecap="round" />
          ) : (
            <circle key={index} cx={x} cy={y} r="8" fill="none" stroke="#ab5748" strokeWidth="2.5" />
          );
        })}
      </svg>
    );
  }
  if (kind === "connect-four") {
    return (
      <div className="games-index-connect" aria-hidden="true">
        {Array.from({ length: 42 }, (_, index) => (
          <span
            key={index}
            className={
              connectFour.has(index) ? `is-${connectFour.get(index)}` : ""
            }
          />
        ))}
      </div>
    );
  }
  if (kind === "othello") {
    return (
      <div className="games-index-othello" aria-hidden="true">
        {Array.from({ length: 64 }, (_, index) => (
          <span key={index}>
            {othello.has(index) && <i className={`is-${othello.get(index)}`} />}
          </span>
        ))}
      </div>
    );
  }
  if (kind === "hex") {
    return (
      <svg
        className="games-index-hex block w-[min(21rem,84vw)] overflow-visible"
        viewBox="0 0 110 74"
        aria-hidden="true"
      >
        {Array.from({ length: 7 }, (_, rank) =>
          Array.from({ length: 7 }, (_, file) => {
            const key = `${file},${rank}`;
            const point = hexPreviewCenter(file, rank);
            return (
              <g key={key}>
                <polygon
                  points={hexPreviewPoints(file, rank)}
                  fill="#faf8f1"
                  stroke="#b1a796"
                  strokeWidth="0.65"
                />
                {(hexRed.has(key) || hexBlue.has(key)) && (
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="4.1"
                    fill="#faf8f1"
                    stroke={hexRed.has(key) ? "#ab5748" : "#315d85"}
                    strokeWidth="0.55"
                  />
                )}
              </g>
            );
          }),
        )}
      </svg>
    );
  }
  if (kind === "backgammon") {
    return (
      <svg
        className="games-index-backgammon block w-[min(21rem,84vw)]"
        viewBox="0 0 320 190"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="318"
          height="188"
          fill="#faf8f1"
          stroke="#746e63"
          strokeWidth="2"
        />
        <rect x="151" y="2" width="18" height="186" fill="#e7e0d3" />
        {Array.from({ length: 12 }, (_, column) => {
          const x = backgammonColumnX(column);
          const fill = column % 2 === 0 ? "#e0d8c8" : "#d7bfa7";
          return (
            <g key={column}>
              <polygon
                points={`${x},8 ${x + 21},8 ${x + 10.5},79`}
                fill={fill}
              />
              <polygon
                points={`${x},182 ${x + 21},182 ${x + 10.5},111`}
                fill={fill}
              />
            </g>
          );
        })}
        {backgammonCheckers.flatMap((stack) =>
          Array.from({ length: stack.count }, (_, index) => (
            <circle
              key={`${stack.side}-${stack.column}-${index}`}
              cx={backgammonColumnX(stack.column) + 10.5}
              cy={stack.side === "top" ? 18 + index * 13 : 172 - index * 13}
              r="8.4"
              fill={stack.color === "white" ? "#faf8f1" : "#292624"}
              stroke={stack.color === "white" ? "#8b8174" : "#ddd3c3"}
              strokeWidth="0.8"
            />
          )),
        )}
      </svg>
    );
  }
  if (kind === "crosshair") {
    return (
      <svg
        className="games-index-crosshair block w-[min(19rem,78vw)]"
        viewBox="0 0 156 156"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="152" height="152" fill="#a69d8f" />
        <line
          x1="0"
          y1="1.75"
          x2="156"
          y2="1.75"
          stroke="#a94636"
          strokeWidth="3.5"
        />
        <line
          x1="0"
          y1="154.25"
          x2="156"
          y2="154.25"
          stroke="#a94636"
          strokeWidth="3.5"
        />
        <line
          x1="1.75"
          y1="3.5"
          x2="1.75"
          y2="152.5"
          stroke="#315f73"
          strokeWidth="3.5"
        />
        <line
          x1="154.25"
          y1="3.5"
          x2="154.25"
          y2="152.5"
          stroke="#315f73"
          strokeWidth="3.5"
        />
        {Array.from({ length: 7 }, (_, rank) =>
          Array.from({ length: 7 }, (_, file) => {
            const key = `${file},${rank}`;
            const x = 3.5 + file * 21.35;
            const y = 3.5 + rank * 21.35;
            const cx = x + 10.2;
            const cy = y + 10.2;
            const isCrosshair = file === 3 || rank === 3;
            const isPivot = file === 3 && rank === 3;
            const isRed = crosshairRed.has(key);
            const isBlue = crosshairBlue.has(key);
            const isPinched = key === "5,3";
            const isPreviewTarget = key === "4,3";
            return (
              <g key={key}>
                <rect
                  x={x}
                  y={y}
                  width="20.4"
                  height="20.4"
                  fill={
                    isPivot
                      ? "#eed39b"
                      : isPinched
                        ? "#f8dfd3"
                        : isPreviewTarget
                          ? "#fbf3df"
                          : isCrosshair
                            ? "#f5e6c4"
                            : "#e4ddd0"
                  }
                />
                {isPivot && (
                  <rect
                    x={x + 0.75}
                    y={y + 0.75}
                    width="18.9"
                    height="18.9"
                    fill="none"
                    stroke="#b67931"
                    strokeWidth="1.5"
                  />
                )}
                {(isRed || isBlue) && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="7.1"
                    fill={isRed ? "#ab5748" : "#315d85"}
                    stroke="#faf8f1"
                    strokeWidth="1"
                  />
                )}
                {isPivot && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="2.6"
                    fill="none"
                    stroke="#f7f4ec"
                    strokeWidth="1.2"
                  />
                )}
                {isPinched && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="8.6"
                    fill="none"
                    stroke="#a94636"
                    strokeWidth="1.6"
                  />
                )}
                {isPreviewTarget && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="7.1"
                    fill="#a94636"
                    fillOpacity="0.38"
                  />
                )}
              </g>
            );
          }),
        )}
      </svg>
    );
  }
  return (
    <div className="games-index-chess" aria-hidden="true">
      {chess.map((piece, index) => (
        <span key={index}>
          {piece && <Image src={`/images/game-previews/chess/${piece === piece.toUpperCase() ? "white" : "black"}-${chessRoles[piece.toLowerCase()]}.svg`} alt="" width={45} height={45} />}
        </span>
      ))}
    </div>
  );
}

export default function GamesPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-14 sm:pt-20">
      <header className="max-w-2xl pb-14 sm:pb-20">
        <h1 className="text-5xl font-semibold tracking-[-0.045em] text-stone-900 sm:text-7xl">
          Game AIs
        </h1>
        <p className="mt-5 max-w-xl font-[family-name:var(--font-newsreader)] text-xl leading-relaxed text-stone-600">
          Get <RektCycle /> by AI. Tactical browser games and classic board
          engines running locally in your browser.
        </p>
      </header>

      {SHOW_AUTOBATTLE && (
        <section
          aria-labelledby="autobattle-heading"
          className="border-y border-stone-300"
        >
          <a
            href="/autobattle/"
            className="autobattle-showcase-row group grid items-center gap-4 py-8 md:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] md:gap-8 md:py-11"
          >
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.08em] text-stone-600">
                Tactical auto battler
              </div>
              <h2
                id="autobattle-heading"
                className="mt-2 text-5xl text-stone-900 transition-colors group-hover:text-orange-900 sm:text-6xl"
              >
                Autobattle
              </h2>
              <p className="mt-3 max-w-md font-[family-name:var(--font-newsreader)] text-xl leading-snug text-stone-700">
                Can a knight stop a T-Rex? Pick your army, line up your squads,
                then watch the battle unfold. Change your formation and upgrade
                your troops between rounds.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="autobattle-play-cta">
                  Play Autobattle
                  <span className="autobattle-play-arrow" aria-hidden="true">
                    →
                  </span>
                </span>
                <span className="text-sm text-stone-600">Guided tutorial included</span>
              </div>
            </div>
            <Image
              className="games-index-autobattle"
              src="/images/game-previews/autobattle.webp"
              alt=""
              width={1248}
              height={624}
              unoptimized
            />
          </a>
        </section>
      )}

      <section
        aria-labelledby="board-engines-heading"
        className={SHOW_AUTOBATTLE ? "pt-16" : undefined}
      >
        <div className="max-w-2xl pb-8">
          <div
            id="board-engines-heading"
            className="font-mono text-[10px] uppercase tracking-[0.1em] text-stone-500"
          >
            Board Game Engines · Rust &amp; WebAssembly
          </div>
          <p className="mt-3 max-w-xl font-[family-name:var(--font-newsreader)] text-lg leading-relaxed text-stone-600">
            Every opponent is a Rust engine compiled to WebAssembly.
          </p>
          {GAMES_ARE_PUBLIC && (
            <a
              href={SOURCE_URL}
              className="mt-4 inline-flex font-mono text-[10px] uppercase tracking-[0.1em] text-stone-500 hover:text-orange-800"
            >
              source code ↗
            </a>
          )}
        </div>

        <ol className="border-b border-stone-300">
          {games.map((game) => (
            <li key={game.href} className="border-t border-stone-300">
              <Link
                href={game.href}
                prefetch={false}
                className="games-index-row group grid min-h-[19rem] items-center gap-8 py-10 sm:py-14 md:grid-cols-[minmax(0,1fr)_minmax(16rem,0.78fr)]"
              >
                <div className="flex h-full flex-col">
                  <div className="font-mono text-[10px] text-stone-500">
                    {game.number}
                  </div>
                  <h2 className="mt-auto text-4xl font-semibold tracking-[-0.035em] text-stone-900 transition-colors group-hover:text-orange-900 sm:text-6xl">
                    {game.title}
                  </h2>
                  <p className="mt-3 font-[family-name:var(--font-newsreader)] text-lg text-stone-600">
                    {game.note}
                  </p>
                  <div className="mt-8 flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.1em] text-stone-500">
                    <span className="text-orange-800">play →</span>
                  </div>
                </div>
                <GamePreview kind={game.preview} />
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
