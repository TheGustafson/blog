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
    "Playable browser games: Autobattle, a deterministic tactical auto battler with 44 units across 8 factions, plus seven Rust board-game engines compiled to WebAssembly.",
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

function AutobattlePreview() {
  const towers = [
    { x: 46, y: 36, color: "#c73b2c", flagDir: 1 },
    { x: 194, y: 36, color: "#c73b2c", flagDir: -1 },
    { x: 46, y: 138, color: "#1f62ad", flagDir: 1 },
    { x: 194, y: 138, color: "#1f62ad", flagDir: -1 },
  ] as const;

  const blueKnights = [
    { x: 68, y: 99 },
    { x: 83, y: 95 },
    { x: 98, y: 99 },
  ] as const;

  const redVanguard = [
    { x: 70, y: 73 },
    { x: 85, y: 70 },
    { x: 100, y: 74 },
  ] as const;

  const blueArchers = [
    { x: 105, y: 128 },
    { x: 118, y: 125 },
    { x: 131, y: 129 },
  ] as const;

  const redArchers = [
    { x: 104, y: 45 },
    { x: 118, y: 42 },
    { x: 132, y: 46 },
  ] as const;

  const airWing = [
    { x: 195, y: 103, scale: 0.92 },
    { x: 207, y: 93, scale: 1 },
    { x: 199, y: 81, scale: 0.96 },
  ] as const;

  const redDefenders = [
    { x: 147, y: 58 },
    { x: 162, y: 63 },
  ] as const;

  return (
    <svg
      className="games-index-autobattle"
      viewBox="0 0 240 176"
      width={240}
      height={176}
      aria-hidden="true"
    >
      {/* Drafting-table battlefield sheet */}
      <rect
        className="autobattle-board-frame"
        x="8"
        y="14"
        width="224"
        height="146"
        fill="#f7f3ea"
        stroke="#57534e"
        strokeWidth="1.4"
      />
      <rect
        x="10.5"
        y="16.5"
        width="219"
        height="141"
        fill="none"
        stroke="#d6cec0"
        strokeWidth="0.6"
      />
      <rect
        x="9"
        y="15"
        width="222"
        height="72"
        fill="#c73b2c"
        fillOpacity="0.045"
      />
      <rect
        x="9"
        y="87"
        width="222"
        height="72"
        fill="#1f62ad"
        fillOpacity="0.045"
      />

      {/* Quiet graph-paper grid & lane dividers */}
      {[24, 40, 72, 88, 104, 120, 136, 152, 168, 200, 216].map((x) => (
        <line
          key={`vx-${x}`}
          x1={x}
          y1="15"
          x2={x}
          y2="159"
          stroke="#dfd7c8"
          strokeWidth="0.55"
        />
      ))}
      {[56, 184].map((x) => (
        <line
          key={`lane-${x}`}
          x1={x}
          y1="15"
          x2={x}
          y2="159"
          stroke="#cfc6b5"
          strokeWidth="0.8"
        />
      ))}
      {[30, 46, 62, 78, 96, 112, 128, 144].map((y) => (
        <line
          key={`hy-${y}`}
          x1="9"
          y1={y}
          x2="231"
          y2={y}
          stroke="#dfd7c8"
          strokeWidth="0.55"
        />
      ))}

      {/* Centerline & drafting registration mark */}
      <line
        x1="9"
        y1="87"
        x2="231"
        y2="87"
        stroke="#78716c"
        strokeWidth="1"
        strokeDasharray="4 3"
      />
      <circle
        cx="120"
        cy="87"
        r="3.2"
        fill="#f7f3ea"
        stroke="#78716c"
        strokeWidth="0.75"
      />
      <path
        d="M 117.5 87 H 122.5 M 120 84.5 V 89.5"
        stroke="#78716c"
        strokeWidth="0.65"
      />

      {/* Subtle cartographic compass hairline in top-left corner */}
      <g transform="translate(22 30.5)" strokeLinecap="round">
        <path
          d="M 0 -7 V 7 M -6 0 H 6"
          stroke="#8c8376"
          strokeWidth="0.65"
        />
        <polygon
          points="0,-5.5 1.8,0 0,-1.4 -1.8,0"
          fill="#b45309"
          fillOpacity="0.85"
        />
        <polygon
          points="0,5.5 1.5,0 0,1.2 -1.5,0"
          fill="none"
          stroke="#8c8376"
          strokeWidth="0.55"
        />
        <text
          x="0"
          y="-8.2"
          textAnchor="middle"
          fill="#78716c"
          fontSize="5.2"
          fontFamily="var(--font-geist-mono), ui-monospace, monospace"
        >
          N
        </text>
      </g>

      {/* Four Command Tower bastions with crenellations and pennants */}
      {towers.map((tower) => (
        <g
          key={`tower-${tower.x}-${tower.y}`}
          transform={`translate(${tower.x} ${tower.y})`}
          strokeLinejoin="round"
        >
          <path
            d="M -8 -6 H -4.8 V -4 H -1.6 V -6 H 1.6 V -4 H 4.8 V -6 H 8 V 8 H -8 Z"
            fill="#f7f3ea"
            stroke="#1c1917"
            strokeWidth="1.15"
          />
          <rect
            x="-6"
            y="-2"
            width="12"
            height="8.5"
            fill={tower.color}
            fillOpacity="0.88"
          />
          <path
            d="M -2 6.5 V 2.4 C -2 0.8 2 0.8 2 2.4 V 6.5 Z"
            fill="#f7f3ea"
          />
          <line
            x1="0"
            y1="-6"
            x2="0"
            y2="-12"
            stroke="#1c1917"
            strokeWidth="1"
          />
          <path
            d={`M 0 -11.8 L ${tower.flagDir * 6.5} -9.8 L 0 -7.8 Z`}
            fill={tower.color}
            stroke="#1c1917"
            strokeWidth="0.65"
          />
        </g>
      ))}

      {/* Blue rear economic structure (sage pavilion + amber finial) */}
      <g transform="translate(78 145)" strokeLinejoin="round">
        <path
          d="M -8 1 L 0 -6 L 8 1 Z"
          fill="#2f6f4e"
          stroke="#1c1917"
          strokeWidth="1.05"
        />
        <rect
          x="-6"
          y="1"
          width="12"
          height="7.5"
          fill="#f7f3ea"
          stroke="#1c1917"
          strokeWidth="1"
        />
        <line
          x1="-2.2"
          y1="1.5"
          x2="-2.2"
          y2="8"
          stroke="#2f6f4e"
          strokeWidth="0.9"
        />
        <line
          x1="2.2"
          y1="1.5"
          x2="2.2"
          y2="8"
          stroke="#2f6f4e"
          strokeWidth="0.9"
        />
        <polygon
          points="0,-9.8 2.2,-7.6 0,-5.4 -2.2,-7.6"
          fill="#b45309"
          stroke="#1c1917"
          strokeWidth="0.65"
        />
      </g>

      {/* Red frontline vanguard (horned helms & round shields) */}
      {redVanguard.map(({ x, y }) => (
        <g
          key={`rv-${x}-${y}`}
          transform={`translate(${x} ${y})`}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d="M 4 -2 L 7.2 5.4"
            stroke="#1c1917"
            strokeWidth="1.1"
          />
          <circle
            cx="-1.4"
            cy="1.4"
            r="4.5"
            fill="#c73b2c"
            stroke="#1c1917"
            strokeWidth="1.05"
          />
          <circle cx="-1.4" cy="1.4" r="1.5" fill="#f7f3ea" />
          <path
            d="M -3.6 -3.8 C -3.6 -6.2 0.8 -6.2 0.8 -3.8 Z"
            fill="#c73b2c"
            stroke="#1c1917"
            strokeWidth="0.95"
          />
          <path
            d="M -3.5 -4.8 L -5.4 -6.8 M 0.7 -4.8 L 2.6 -6.8"
            stroke="#1c1917"
            strokeWidth="0.85"
          />
        </g>
      ))}

      {/* Blue frontline knights (heater shields, helms & lances) */}
      {blueKnights.map(({ x, y }) => (
        <g
          key={`bk-${x}-${y}`}
          transform={`translate(${x} ${y})`}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d="M 4.4 4.2 L 6.4 -6.6"
            stroke="#1c1917"
            strokeWidth="1.1"
          />
          <path
            d="M -4.4 -2.6 H 2.6 V 1.6 C 2.6 4.4 -0.9 6.2 -0.9 6.2 C -0.9 6.2 -4.4 4.4 -4.4 1.6 Z"
            fill="#1f62ad"
            stroke="#1c1917"
            strokeWidth="1.05"
          />
          <path
            d="M -0.9 -1.5 V 4.4 M -3.1 0.8 H 1.3"
            stroke="#f7f3ea"
            strokeWidth="0.9"
          />
          <circle
            cx="-0.9"
            cy="-5"
            r="2.2"
            fill="#f7f3ea"
            stroke="#1c1917"
            strokeWidth="0.95"
          />
        </g>
      ))}

      {/* Frontline steel-clash sparks */}
      <g stroke="#b45309" strokeWidth="1" strokeLinecap="round">
        <path d="M 75 84 L 78 86 M 78 83 L 76 87" />
        <path d="M 92 84 L 95 86 M 95 83 L 93 87" />
      </g>

      {/* Center-right Giant / Apex Colossus silhouette */}
      <g transform="translate(141 82)" strokeLinejoin="round">
        <polygon
          points="-10,-12 10,-12 14,-5 14,7 10,12 -10,12 -14,7 -14,-5"
          fill="none"
          stroke="#b45309"
          strokeWidth="0.85"
          strokeDasharray="2.5 2"
        />
        {/* Legs */}
        <path
          d="M -6.5 4 L -8 11.5 H -3.5 L -2.2 5 M 6.5 4 L 8 11.5 H 3.5 L 2.2 5"
          fill="#1f62ad"
          stroke="#1c1917"
          strokeWidth="1.15"
        />
        {/* Armored torso & stepped pauldrons */}
        <path
          d="M -11 -6 L -7 -9.5 H 7 L 11 -6 L 9.5 4.5 H -9.5 Z"
          fill="#1f62ad"
          stroke="#1c1917"
          strokeWidth="1.2"
        />
        {/* Articulated cannon arm */}
        <path
          d="M 10 -4.5 L 15 -7.5 L 16.5 -4.8 L 11 -1.5 Z"
          fill="#f7f3ea"
          stroke="#1c1917"
          strokeWidth="1"
        />
        {/* Head visor */}
        <rect
          x="-3.6"
          y="-13"
          width="7.2"
          height="3.8"
          fill="#f7f3ea"
          stroke="#1c1917"
          strokeWidth="1.05"
        />
        <line
          x1="-1.8"
          y1="-11.1"
          x2="1.8"
          y2="-11.1"
          stroke="#b45309"
          strokeWidth="1.2"
        />
        {/* Amber reactor core */}
        <polygon
          points="0,-5.4 3.4,-2 0,1.4 -3.4,-2"
          fill="#b45309"
          stroke="#f7f3ea"
          strokeWidth="0.75"
        />
      </g>

      {/* Red defenders bracing against the Colossus */}
      {redDefenders.map(({ x, y }) => (
        <g key={`rd-${x}-${y}`} transform={`translate(${x} ${y})`}>
          <polygon
            points="0,-4.6 4.4,0 0,4.6 -4.4,0"
            fill="#c73b2c"
            stroke="#1c1917"
            strokeWidth="1"
          />
          <circle cx="0" cy="0" r="1.3" fill="#f7f3ea" />
        </g>
      ))}

      {/* Red backline archers */}
      {redArchers.map(({ x, y }) => (
        <g
          key={`ra-${x}-${y}`}
          transform={`translate(${x} ${y})`}
          strokeLinecap="round"
        >
          <path
            d="M -4.2 1.8 Q 0 6.2 4.2 1.8"
            fill="none"
            stroke="#1c1917"
            strokeWidth="1.05"
          />
          <line
            x1="0"
            y1="-0.5"
            x2="0"
            y2="5.6"
            stroke="#c73b2c"
            strokeWidth="0.95"
          />
          <path
            d="M -3.2 1 L 0 -4.2 L 3.2 1 Z"
            fill="#c73b2c"
            stroke="#1c1917"
            strokeWidth="0.95"
          />
        </g>
      ))}

      {/* Blue backline archers with drawn longbows */}
      {blueArchers.map(({ x, y }) => (
        <g
          key={`ba-${x}-${y}`}
          transform={`translate(${x} ${y})`}
          strokeLinecap="round"
        >
          <path
            d="M -4.2 -1.8 Q 0 -6.2 4.2 -1.8"
            fill="none"
            stroke="#1c1917"
            strokeWidth="1.05"
          />
          <line
            x1="0"
            y1="0.5"
            x2="0"
            y2="-5.6"
            stroke="#1f62ad"
            strokeWidth="0.95"
          />
          <path
            d="M -3.2 -0.6 L 0 4.4 L 3.2 -0.6 Z"
            fill="#1f62ad"
            stroke="#1c1917"
            strokeWidth="0.95"
          />
        </g>
      ))}

      {/* Blue field mortar / artillery piece */}
      <g transform="translate(158 136)" strokeLinejoin="round">
        <path
          d="M -5 2 L 2.5 -5 L 5.2 -2.2 L -1.8 4.4 Z"
          fill="#1f62ad"
          stroke="#1c1917"
          strokeWidth="1.05"
        />
        <circle
          cx="-3"
          cy="3.8"
          r="3.1"
          fill="#f7f3ea"
          stroke="#1c1917"
          strokeWidth="1.05"
        />
        <circle cx="-3" cy="3.8" r="0.9" fill="#1c1917" />
      </g>

      {/* East flank air wing (angled winged silhouettes) */}
      {airWing.map(({ x, y, scale }) => (
        <g
          key={`air-${x}-${y}`}
          transform={`translate(${x} ${y}) scale(${scale})`}
          strokeLinejoin="round"
        >
          <path
            d="M 0 -5.4 L 6.4 2.4 L 2 0.8 L 0 4.2 L -2 0.8 L -6.4 2.4 Z"
            fill="#1f62ad"
            stroke="#1c1917"
            strokeWidth="1"
          />
          <path
            d="M -2.5 0 L 0 -2.6 L 2.5 0"
            fill="none"
            stroke="#f7f3ea"
            strokeWidth="0.75"
          />
        </g>
      ))}

      {/* Flanking flight arc aiming at Red's East Command Tower */}
      <path
        d="M 200 75 Q 204 58 199 47"
        fill="none"
        stroke="#1f62ad"
        strokeWidth="1.15"
        strokeDasharray="2.5 2.2"
      />
      <path
        d="M 196.8 50 L 199 46.2 L 201.8 49.4"
        fill="none"
        stroke="#1f62ad"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Curved artillery arc & burst reticle */}
      <path
        d="M 161 130 Q 176 80 131 46"
        fill="none"
        stroke="#b45309"
        strokeWidth="1.35"
        strokeDasharray="3.8 2.4"
      />
      <g transform="translate(131 46)" stroke="#b45309" strokeLinecap="round">
        <circle cx="0" cy="0" r="4.2" fill="none" strokeWidth="1.1" />
        <path
          d="M -6.2 0 H -3.8 M 3.8 0 H 6.2 M 0 -6.2 V -3.8 M 0 3.8 V 6.2"
          strokeWidth="0.95"
        />
      </g>

      {/* Secondary archer volley & Red counter-fire arcs */}
      <path
        d="M 116 119 Q 108 94 94 78"
        fill="none"
        stroke="#b45309"
        strokeOpacity="0.8"
        strokeWidth="1"
        strokeDasharray="2.5 2.2"
      />
      <path
        d="M 105 51 Q 84 68 83 89"
        fill="none"
        stroke="#c73b2c"
        strokeOpacity="0.65"
        strokeWidth="1"
        strokeDasharray="2.5 2.4"
      />

      {/* Restrained handwritten marginalia in clean outer margins */}
      <text
        x="217"
        y="10"
        textAnchor="middle"
        fill="#57534e"
        fontSize="10.5"
        fontFamily="var(--font-notebook-hand), cursive"
      >
        flank!
      </text>
      <path
        d="M 217 11.5 Q 218 16 216 21"
        fill="none"
        stroke="#78716c"
        strokeWidth="0.85"
        strokeLinecap="round"
      />

      <text
        x="78"
        y="172"
        textAnchor="middle"
        fill="#2f6f4e"
        fontSize="10"
        fontFamily="var(--font-notebook-hand), cursive"
      >
        econ
      </text>
      <path
        d="M 78 164 V 156"
        fill="none"
        stroke="#2f6f4e"
        strokeOpacity="0.7"
        strokeWidth="0.8"
        strokeLinecap="round"
      />

      <text
        x="231"
        y="172"
        textAnchor="end"
        fill="#78716c"
        fontSize="9.5"
        fontFamily="var(--font-notebook-hand), cursive"
      >
        52×36 drafting board
      </text>
    </svg>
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
            className="autobattle-showcase-row group grid min-h-[17rem] items-center gap-8 py-10 sm:py-14 md:grid-cols-[minmax(0,1fr)_minmax(16rem,0.78fr)]"
          >
            <div className="flex flex-col">
              <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-stone-500">
                Tactical Auto Battler · Deterministic Browser Engine
              </div>
              <h2
                id="autobattle-heading"
                className="mt-3 text-4xl font-semibold tracking-[-0.035em] text-stone-900 transition-colors group-hover:text-orange-900 sm:text-6xl"
              >
                Autobattle
              </h2>
              <p className="mt-3 font-[family-name:var(--font-newsreader)] text-lg leading-relaxed text-stone-600">
                Draft formations across a 52×36 three-lane battlefield divided
                by two chasms, contest midfield relays and active towers, and
                forge two of seven alliances. Features 44 units across 8
                factions, 72 unit techs, a 20-mission campaign, daily
                challenges, a 5-stage draft gauntlet, deterministic replays,
                and a freeform sandbox.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                <span className="autobattle-play-cta">
                  Play Autobattle
                  <span className="autobattle-play-arrow" aria-hidden="true">
                    →
                  </span>
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-stone-500">
                  guided tutorial · runs locally
                </span>
              </div>
            </div>
            <AutobattlePreview />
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
