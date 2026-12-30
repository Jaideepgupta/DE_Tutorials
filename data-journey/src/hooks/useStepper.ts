import { useCallback, useEffect, useRef, useState } from "react";

/** Plays steps 1..count on a timer, for animations that show work happening. */
export const useStepper = () => {
  const [step, setStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }, []);

  useEffect(() => stop, [stop]);

  const start = useCallback((count: number, stepMs: number, onDone?: () => void) => {
    stop();
    let current = 1;
    setStep(current);
    setIsRunning(true);
    timer.current = setInterval(() => {
      if (current < count) {
        current++;
        setStep(current);
        return;
      }
      stop();
      setIsRunning(false);
      onDone?.();
    }, stepMs);
  }, [stop]);

  return { step, isRunning, start };
};
