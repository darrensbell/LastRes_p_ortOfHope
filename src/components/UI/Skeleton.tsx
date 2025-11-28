
import React from 'react';

interface Props {
  className?: string;
}

const Skeleton: React.FC<Props> = ({ className = '' }) => {
  return (
    <div className={`animate-pulse bg-white/5 rounded-lg ${className}`}></div>
  );
};

export default Skeleton;
