"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import confetti from "canvas-confetti";
import Image from "next/image";
import bingo from "./bingo.gif";

function shuffleArray(array: number[]): number[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createShuffledBoard(size: number): number[] {
  const total = size * size;
  const numbers = Array.from({ length: total }, (_, i) => i + 1);
  return shuffleArray(numbers);
}

export default function Home() {
  const [gridSize, setGridSize] = useState(5);
  const [shuffledNumbers, setShuffledNumbers] = useState<number[]>([]);
  const [selectedButtons, setSelectedButtons] = useState<Set<string>>(new Set());

  const [manualInputMode, setManualInputMode] = useState(false);
  const [assignedNumbers, setAssignedNumbers] = useState<number[]>(() =>
    Array(25).fill(0)
  );
  const [confirmedManualNumbers, setConfirmedManualNumbers] = useState<number[]>([]);

  const [showModal, setShowModal] = useState(false);
  const [hasWon, setHasWon] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const totalCells = gridSize * gridSize;
  const isManualSetup = manualInputMode && confirmedManualNumbers.length === 0;

  // Initialize board on client mount and when gridSize changes
  useEffect(() => {
    setShuffledNumbers(createShuffledBoard(gridSize));
  }, [gridSize]);

  // Compute winning lines & score from selectedButtons
  const { winningRows, winningCols, winningDiagonals, score } = useMemo(() => {
    let newScore = 0;
    const rows = new Set<number>();
    const cols = new Set<number>();
    const diagonals = new Set<string>();

    // Check rows
    for (let i = 0; i < gridSize; i++) {
      let win = true;
      for (let j = 0; j < gridSize; j++) {
        if (!selectedButtons.has(`${i}-${j}`)) {
          win = false;
          break;
        }
      }
      if (win) {
        rows.add(i);
        newScore++;
      }
    }

    // Check columns
    for (let j = 0; j < gridSize; j++) {
      let win = true;
      for (let i = 0; i < gridSize; i++) {
        if (!selectedButtons.has(`${i}-${j}`)) {
          win = false;
          break;
        }
      }
      if (win) {
        cols.add(j);
        newScore++;
      }
    }

    // Main diagonal
    let diag1 = true;
    for (let i = 0; i < gridSize; i++) {
      if (!selectedButtons.has(`${i}-${i}`)) {
        diag1 = false;
        break;
      }
    }
    if (diag1) {
      for (let i = 0; i < gridSize; i++) {
        diagonals.add(`${i}-${i}`);
      }
      newScore++;
    }

    // Anti-diagonal
    let diag2 = true;
    for (let i = 0; i < gridSize; i++) {
      if (!selectedButtons.has(`${i}-${gridSize - 1 - i}`)) {
        diag2 = false;
        break;
      }
    }
    if (diag2) {
      for (let i = 0; i < gridSize; i++) {
        diagonals.add(`${i}-${gridSize - 1 - i}`);
      }
      newScore++;
    }

    return {
      winningRows: rows,
      winningCols: cols,
      winningDiagonals: diagonals,
      score: newScore,
    };
  }, [selectedButtons, gridSize]);

  // Trigger win modal & confetti when reaching target score
  useEffect(() => {
    if (score >= gridSize && !hasWon) {
      setHasWon(true);
      setShowModal(true);

      if (canvasRef.current) {
        const myConfetti = confetti.create(canvasRef.current, {
          resize: true,
          useWorker: true,
        });
        myConfetti({
          particleCount: 120,
          spread: 100,
          origin: { y: 0.6 },
        });
      }
    } else if (score < gridSize && hasWon) {
      setHasWon(false);
    }
  }, [score, gridSize, hasWon]);

  // Next available number for manual input mode
  const nextManualNumber = useMemo(() => {
    const assignedSet = new Set(assignedNumbers.filter((num) => num !== 0));
    let nextNum = 1;
    while (assignedSet.has(nextNum)) {
      nextNum++;
    }
    return nextNum <= totalCells ? nextNum : null;
  }, [assignedNumbers, totalCells]);

  const filledManualCount = useMemo(
    () => assignedNumbers.filter((num) => num !== 0).length,
    [assignedNumbers]
  );

  const handleManualCellClick = (index: number) => {
    setAssignedNumbers((prev) => {
      const next = [...prev];
      if (next[index] !== 0) {
        next[index] = 0;
      } else {
        const assignedSet = new Set(next.filter((num) => num !== 0));
        let nextNum = 1;
        while (assignedSet.has(nextNum)) {
          nextNum++;
        }
        next[index] = nextNum;
      }
      return next;
    });
  };

  const handleAutoFillRemaining = () => {
    setAssignedNumbers((prev) => {
      const assignedSet = new Set(prev.filter((num) => num !== 0));
      const remaining: number[] = [];
      for (let n = 1; n <= totalCells; n++) {
        if (!assignedSet.has(n)) remaining.push(n);
      }
      const shuffledRemaining = shuffleArray(remaining);
      let remIdx = 0;
      return prev.map((val) => (val === 0 ? shuffledRemaining[remIdx++] : val));
    });
  };

  const handleSelectionClick = (key: string) => {
    setSelectedButtons((prevSelected) => {
      const newSelected = new Set(prevSelected);
      if (newSelected.has(key)) {
        newSelected.delete(key);
      } else {
        newSelected.add(key);
      }
      return newSelected;
    });
  };

  const handleShuffle = () => {
    setShuffledNumbers(createShuffledBoard(gridSize));
    setSelectedButtons(new Set());
    setShowModal(false);
    setHasWon(false);
  };

  const handleResetMarks = () => {
    setSelectedButtons(new Set());
    setShowModal(false);
    setHasWon(false);
  };

  const handleGridChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSize = Number(e.target.value);
    setGridSize(newSize);
    setAssignedNumbers(Array(newSize * newSize).fill(0));
    setManualInputMode(false);
    setConfirmedManualNumbers([]);
    setSelectedButtons(new Set());
    setShowModal(false);
    setHasWon(false);
  };

  const handleToggleManualMode = () => {
    const nextMode = !manualInputMode;
    setManualInputMode(nextMode);
    setAssignedNumbers(Array(totalCells).fill(0));
    setConfirmedManualNumbers([]);
    setSelectedButtons(new Set());
    setShowModal(false);
    setHasWon(false);
  };

  const handlePlayAgain = () => {
    setShowModal(false);
    setHasWon(false);
    setSelectedButtons(new Set());
    if (!manualInputMode) {
      setShuffledNumbers(createShuffledBoard(gridSize));
    }
  };

  const numbersToDisplay = manualInputMode
    ? confirmedManualNumbers.length > 0
      ? confirmedManualNumbers
      : assignedNumbers
    : shuffledNumbers;

  const cellTextClass =
    gridSize <= 4
      ? "text-2xl sm:text-3xl"
      : gridSize === 5
      ? "text-xl sm:text-2xl"
      : gridSize === 6
      ? "text-base sm:text-xl"
      : gridSize === 7
      ? "text-sm sm:text-lg"
      : "text-xs sm:text-base";

  const cellGapClass = gridSize >= 7 ? "gap-1 sm:gap-1.5" : "gap-1.5 sm:gap-2";
  const progressPercent = Math.min(100, Math.round((score / gridSize) * 100));

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-3 py-6 sm:px-6">
      {/* Confetti overlay canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-50"
      />

      <div className="w-full max-w-lg bg-white/85 backdrop-blur-sm rounded-3xl shadow-lg border border-amber-200/80 p-4 sm:p-6">
        {/* Header */}
        <header className="text-center mb-5">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#3d4252] tracking-wide">
            Bingo Game@Home
          </h1>
          <p className="text-sm text-[#6b7280] mt-1">
            เรียงครบ {gridSize} แถว (แนวนอน แนวตั้ง หรือแนวทแยง) เพื่อชนะ!
          </p>
        </header>

        {/* Controls & Score bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#fff7e8] rounded-2xl p-3 sm:p-4 mb-4 border border-amber-200/60">
          <div className="flex items-center gap-2">
            <label
              htmlFor="gridSize"
              className="text-base font-bold text-[#4b5063]"
            >
              ขนาดตาราง:
            </label>
            <select
              id="gridSize"
              aria-label="Grid Size"
              value={gridSize}
              onChange={handleGridChange}
              className="bg-white border border-amber-300 rounded-xl px-3 py-1.5 text-[#3d4252] font-bold shadow-xs focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
            >
              {[3, 4, 5, 6, 7, 8].map((size) => (
                <option key={size} value={size}>
                  {size}x{size}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 flex-1 min-w-[140px] justify-end">
            <div className="text-right">
              <div className="text-sm text-[#6b7280] leading-none">คะแนน</div>
              <div className="text-xl font-bold text-[#3d4252]">
                {score} <span className="text-sm text-[#9ca3af]">/ {gridSize}</span>
              </div>
            </div>
            <div className="w-20 sm:w-24 h-3 bg-amber-100 rounded-full overflow-hidden border border-amber-200">
              <div
                className="h-full bg-[#8ec36b] transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Manual setup helper banner */}
        {isManualSetup && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-purple-50 border border-purple-200 text-center text-sm sm:text-base text-purple-900">
            {nextManualNumber !== null ? (
              <span>
                แตะช่องว่างเพื่อวางเลข{" "}
                <strong className="text-lg text-purple-700">
                  {nextManualNumber}
                </strong>{" "}
                <span className="text-purple-500">
                  ({filledManualCount}/{totalCells})
                </span>
              </span>
            ) : (
              <span className="text-green-700 font-bold">
                วางตัวเลขครบทุกช่องแล้ว! กด &quot;เสร็จสิ้นการเลือก&quot; เพื่อเริ่มเล่น
              </span>
            )}
          </div>
        )}

        {/* Bingo Grid */}
        <div
          className={`grid ${cellGapClass} w-full aspect-square mx-auto select-none`}
          style={{
            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: totalCells }, (_, index) => {
            const row = Math.floor(index / gridSize);
            const col = index % gridSize;
            const key = `${row}-${col}`;
            const num = numbersToDisplay[index] ?? 0;
            const displayValue = num !== 0 ? num : "";

            const isSelected = selectedButtons.has(key);
            const isWinning =
              winningRows.has(row) ||
              winningCols.has(col) ||
              winningDiagonals.has(key);

            let cellStyle =
              "bg-[#7fb5d7] hover:bg-[#6da6cb] text-white border-b-4 border-[#5d94b8]";
            if (isManualSetup) {
              cellStyle =
                num !== 0
                  ? "bg-[#9b7fb8] hover:bg-[#8a6da8] text-white border-b-4 border-[#745691]"
                  : "bg-gray-100 hover:bg-gray-200 text-[#4b5063] border-2 border-dashed border-gray-300";
            } else if (isWinning) {
              cellStyle =
                "bg-[#8ec36b] hover:bg-[#7fb55c] text-white border-b-4 border-[#6c9e4c] ring-2 ring-[#b6d084]/70";
            } else if (isSelected) {
              cellStyle =
                "bg-[#e37a81] hover:bg-[#d86970] text-white border-b-4 border-[#c4565e]";
            }

            return (
              <button
                key={key}
                type="button"
                aria-pressed={!isManualSetup ? isSelected : undefined}
                onClick={() => {
                  if (isManualSetup) {
                    handleManualCellClick(index);
                  } else {
                    handleSelectionClick(key);
                  }
                }}
                className={`w-full h-full min-w-0 min-h-0 rounded-xl flex items-center justify-center font-bold transition-all duration-150 active:scale-95 cursor-pointer shadow-xs ${cellTextClass} ${cellStyle}`}
              >
                {displayValue}
              </button>
            );
          })}
        </div>

        {/* Manual setup confirm / helpers */}
        {isManualSetup && (
          <div className="mt-4 flex flex-col items-center gap-2.5">
            <div className="flex flex-wrap justify-center gap-2 w-full">
              <button
                type="button"
                onClick={handleAutoFillRemaining}
                disabled={filledManualCount === totalCells}
                className="flex-1 min-w-[130px] px-3 py-2 rounded-xl text-sm font-bold bg-amber-100 text-amber-900 hover:bg-amber-200 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
              >
                เติมที่เหลืออัตโนมัติ
              </button>
              <button
                type="button"
                onClick={() => setAssignedNumbers(Array(totalCells).fill(0))}
                disabled={filledManualCount === 0}
                className="flex-1 min-w-[110px] px-3 py-2 rounded-xl text-sm font-bold bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
              >
                ล้างกระดาน
              </button>
            </div>
            <button
              type="button"
              onClick={() => setConfirmedManualNumbers([...assignedNumbers])}
              disabled={filledManualCount < totalCells}
              className={`w-full py-2.5 rounded-xl font-bold text-white transition cursor-pointer ${
                filledManualCount === totalCells
                  ? "bg-blue-600 hover:bg-blue-700 shadow-sm"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              เสร็จสิ้นการเลือก
            </button>
          </div>
        )}

        {/* Bottom action buttons */}
        <div className="flex flex-wrap gap-2.5 mt-5">
          {!manualInputMode && (
            <button
              type="button"
              onClick={handleShuffle}
              className="flex-1 min-w-[130px] px-4 py-2.5 bg-[#3d8b40] hover:bg-[#337736] text-white font-bold rounded-xl shadow-xs transition active:scale-98 cursor-pointer"
            >
              สุ่มตัวเลขใหม่
            </button>
          )}
          {!isManualSetup && selectedButtons.size > 0 && (
            <button
              type="button"
              onClick={handleResetMarks}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-xs transition active:scale-98 cursor-pointer"
            >
              ล้างช่องที่เลือก
            </button>
          )}
          <button
            type="button"
            onClick={handleToggleManualMode}
            className={`flex-1 min-w-[130px] px-4 py-2.5 font-bold rounded-xl text-white shadow-xs transition active:scale-98 cursor-pointer ${
              manualInputMode
                ? "bg-rose-500 hover:bg-rose-600"
                : "bg-[#a779b8] hover:bg-[#9567a6]"
            }`}
          >
            {manualInputMode ? "กลับโหมดสุ่ม" : "เลือกตัวเลขเอง"}
          </button>
        </div>
      </div>

      {/* Win Modal */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-40"
          role="dialog"
          aria-modal="true"
          aria-labelledby="win-modal-title"
        >
          <div className="bg-white p-6 sm:p-8 rounded-3xl text-center max-w-sm w-full shadow-2xl border border-amber-200">
            <h2
              id="win-modal-title"
              className="text-4xl font-bold mb-2 text-[#3d4252]"
            >
              BINGO! You Win!
            </h2>
            <p className="text-sm text-[#6b7280] mb-4">
              ทำได้ {score} แถว บนตาราง {gridSize}x{gridSize}
            </p>
            <div className="rounded-2xl overflow-hidden mb-5 bg-amber-50">
              <Image
                src={bingo}
                alt="Bingo Celebration"
                width={320}
                height={320}
                className="w-full h-auto object-contain"
                unoptimized
              />
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={handlePlayAgain}
                className="flex-1 px-4 py-2.5 bg-[#3d8b40] hover:bg-[#337736] text-white font-bold rounded-xl transition cursor-pointer"
              >
                เล่นเกมใหม่
              </button>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2.5 bg-gray-200 hover:bg-gray-300 text-[#3d4252] font-bold rounded-xl transition cursor-pointer"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
