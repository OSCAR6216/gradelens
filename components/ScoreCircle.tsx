"use client";

import { useEffect, useState } from "react";

type ScoreCircleProps = {
  score: number;
};

export default function ScoreCircle({ score }: ScoreCircleProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const finalScore = Math.min(Math.max(score, 0), 100);

    setAnimatedScore(0);

    const interval = window.setInterval(() => {
      setAnimatedScore((currentScore) => {
        if (currentScore >= finalScore) {
          window.clearInterval(interval);
          return finalScore;
        }

        return currentScore + 1;
      });
    }, 18);

    return () => window.clearInterval(interval);
  }, [score]);

  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const progressOffset =
    circumference - (animatedScore / 100) * circumference;

  return (
    <div className="relative flex h-44 w-44 items-center justify-center">
      <svg
        width="176"
        height="176"
        viewBox="0 0 176 176"
        className="-rotate-90"
        aria-label={`Puntuación ${animatedScore}%`}
      >
        <defs>
          <linearGradient
            id="score-gradient"
            x1="0"
            y1="0"
            x2="176"
            y2="176"
          >
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>

        <circle
          cx="88"
          cy="88"
          r={radius}
          fill="none"
          strokeWidth="12"
          className="stroke-zinc-800"
        />

        <circle
          cx="88"
          cy="88"
          r={radius}
          fill="none"
          stroke="url(#score-gradient)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={progressOffset}
          className="transition-[stroke-dashoffset] duration-300 ease-out"
        />
      </svg>

      <div className="absolute text-center">
        <p className="text-4xl font-bold tracking-tight text-white">
          {animatedScore}%
        </p>

        <p className="mt-1 text-xs uppercase tracking-[0.18em] text-zinc-500">
          Puntuación
        </p>
      </div>
    </div>
  );
}