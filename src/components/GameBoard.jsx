import { useEffect, useRef } from 'react';

const CELL_SIZE = 20;

export const GameBoard = ({ 
  width, 
  height, 
  snake1, 
  snake2, 
  food, 
  visualization,
  showVisualization 
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // Clear canvas
    ctx.fillStyle = 'hsl(220, 25%, 8%)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = 'hsl(220, 15%, 15%)';
    ctx.lineWidth = 0.5;
    
    for (let x = 0; x <= width; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL_SIZE, 0);
      ctx.lineTo(x * CELL_SIZE, height * CELL_SIZE);
      ctx.stroke();
    }
    
    for (let y = 0; y <= height; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL_SIZE);
      ctx.lineTo(width * CELL_SIZE, y * CELL_SIZE);
      ctx.stroke();
    }

    // Draw visualization overlays
    if (showVisualization && visualization) {
      // Draw visited nodes
      if (visualization.visitedSet) {
        ctx.fillStyle = 'hsla(270, 70%, 60%, 0.2)';
        visualization.visitedSet.forEach(nodeKey => {
          const [x, y] = nodeKey.split(',').map(Number);
          ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        });
      }

      // Draw path
      if (visualization.path && visualization.path.length > 0) {
        ctx.strokeStyle = 'hsla(140, 80%, 50%, 0.6)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.beginPath();
        visualization.path.forEach((node, i) => {
          const x = (node.x + 0.5) * CELL_SIZE;
          const y = (node.y + 0.5) * CELL_SIZE;
          
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        });
        ctx.stroke();

        // Draw path nodes
        ctx.fillStyle = 'hsl(140, 80%, 50%)';
        visualization.path.forEach(node => {
          ctx.beginPath();
          ctx.arc(
            (node.x + 0.5) * CELL_SIZE,
            (node.y + 0.5) * CELL_SIZE,
            3,
            0,
            Math.PI * 2
          );
          ctx.fill();
        });
      }
    }

    // Draw food
    if (food) {
      const gradient = ctx.createRadialGradient(
        (food.x + 0.5) * CELL_SIZE,
        (food.y + 0.5) * CELL_SIZE,
        0,
        (food.x + 0.5) * CELL_SIZE,
        (food.y + 0.5) * CELL_SIZE,
        CELL_SIZE / 2
      );
      gradient.addColorStop(0, 'hsl(50, 100%, 60%)');
      gradient.addColorStop(1, 'hsl(50, 100%, 40%)');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(
        (food.x + 0.5) * CELL_SIZE,
        (food.y + 0.5) * CELL_SIZE,
        CELL_SIZE / 3,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Glow effect
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'hsl(50, 100%, 50%)';
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Draw Snake 1 (Player)
    if (snake1 && snake1.length > 0) {
      snake1.forEach((segment, i) => {
        const isHead = i === 0;
        const alpha = isHead ? 1 : 0.7 - (i / snake1.length) * 0.3;
        
        ctx.fillStyle = `hsla(190, 100%, 50%, ${alpha})`;
        ctx.fillRect(
          segment.x * CELL_SIZE + 1,
          segment.y * CELL_SIZE + 1,
          CELL_SIZE - 2,
          CELL_SIZE - 2
        );

        if (isHead) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = 'hsl(190, 100%, 50%)';
          ctx.fillRect(
            segment.x * CELL_SIZE + 1,
            segment.y * CELL_SIZE + 1,
            CELL_SIZE - 2,
            CELL_SIZE - 2
          );
          ctx.shadowBlur = 0;
        }
      });
    }

    // Draw Snake 2 (CPU)
    if (snake2 && snake2.length > 0) {
      snake2.forEach((segment, i) => {
        const isHead = i === 0;
        const alpha = isHead ? 1 : 0.7 - (i / snake2.length) * 0.3;
        
        ctx.fillStyle = `hsla(18, 100%, 60%, ${alpha})`;
        ctx.fillRect(
          segment.x * CELL_SIZE + 1,
          segment.y * CELL_SIZE + 1,
          CELL_SIZE - 2,
          CELL_SIZE - 2
        );

        if (isHead) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = 'hsl(18, 100%, 60%)';
          ctx.fillRect(
            segment.x * CELL_SIZE + 1,
            segment.y * CELL_SIZE + 1,
            CELL_SIZE - 2,
            CELL_SIZE - 2
          );
          ctx.shadowBlur = 0;
        }
      });
    }

  }, [width, height, snake1, snake2, food, visualization, showVisualization]);

  return (
    <div className="flex justify-center items-center p-4 bg-card rounded-lg border border-border">
      <canvas
        ref={canvasRef}
        width={width * CELL_SIZE}
        height={height * CELL_SIZE}
        className="border border-border rounded"
      />
    </div>
  );
};
