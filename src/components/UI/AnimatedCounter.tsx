
import React, { useEffect, useState } from 'react';

interface Props {
  value: number;
  formatter?: (val: number) => string;
  duration?: number;
}

const AnimatedCounter: React.FC<Props> = ({ value, formatter = (v) => v.toString(), duration = 1000 }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const startValue = displayValue;
    const endValue = value;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Ease out quart
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      
      const current = startValue + (endValue - startValue) * easeProgress;
      setDisplayValue(current);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }, [value]);

  return <>{formatter(displayValue)}</>;
};

export default AnimatedCounter;
