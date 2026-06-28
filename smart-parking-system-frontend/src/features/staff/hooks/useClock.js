import { useEffect, useState } from "react";

export const useClock = () => {
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    const interval = window.setInterval(() => setClock(new Date()), 1000);

    return () => window.clearInterval(interval);
  }, []);

  return clock;
};
