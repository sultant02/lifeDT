import { useState, useEffect } from 'react';
import { Timeline } from '@/sections/Timeline';

function App() {
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    const handleResize = () => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="w-screen h-screen bg-[#0a0e1a] overflow-hidden">
      <Timeline width={dimensions.width} height={dimensions.height} />
    </div>
  );
}

export default App;
