import { useState, useEffect, useCallback, useRef } from 'react';
import { GameBoard } from '../components/GameBoard';
import { Controls } from '../components/Controls';
import { StatsPanel } from '../components/StatsPanel';
import { Graph } from '../game/graph';
import { Agent } from '../game/agent';
import { planNextDirection } from '../game/aiEngine';
import { toast } from 'sonner';

const GRID_WIDTH = 30;
const GRID_HEIGHT = 20;

const Index = () => {
  const [gameState, setGameState] = useState('ready'); // ready, playing, paused, gameover
  const [snake1, setSnake1] = useState([{ x: 5, y: 10 }]);
  const [snake2, setSnake2] = useState([{ x: 24, y: 10 }]);
  const [direction1, setDirection1] = useState({ dx: 1, dy: 0 });
  const [direction2, setDirection2] = useState({ dx: -1, dy: 0 });
  const [food, setFood] = useState({ x: 15, y: 10 });
  const [score1, setScore1] = useState(0);
  const [score2, setScore2] = useState(0);
  const [gameSpeed, setGameSpeed] = useState(150);
  const [showVisualization, setShowVisualization] = useState(true);
  const [player1Algorithm, setPlayer1Algorithm] = useState('astar');
  const [player2Algorithm, setPlayer2Algorithm] = useState('dijkstra');
  const [planInterval, setPlanInterval] = useState(500);
  const [visualization, setVisualization] = useState(null);
  const [player1Stats, setPlayer1Stats] = useState({});
  const [player2Stats, setPlayer2Stats] = useState({});

  const graphRef = useRef(new Graph(GRID_WIDTH, GRID_HEIGHT));
  const agent1Ref = useRef(new Agent(player1Algorithm));
  const agent2Ref = useRef(new Agent(player2Algorithm));
  const gameLoopRef = useRef(null);

  // Generate random food position
  const generateFood = useCallback(() => {
    let newFood;
    let attempts = 0;
    const maxAttempts = 100;

    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_WIDTH),
        y: Math.floor(Math.random() * GRID_HEIGHT),
      };
      attempts++;
    } while (
      attempts < maxAttempts &&
      (snake1.some(seg => seg.x === newFood.x && seg.y === newFood.y) ||
        snake2.some(seg => seg.x === newFood.x && seg.y === newFood.y))
    );

    return newFood;
  }, [snake1, snake2]);

  // CPU planning and movement — uses aiEngine wrapper for safer choices
  const moveCPU = useCallback((which = 2) => {
    const graph = graphRef.current;
    const agent = which === 1 ? agent1Ref.current : agent2Ref.current;
    const mySnake = which === 1 ? snake1 : snake2;
    const otherSnake = which === 1 ? snake2 : snake1;

    const { direction, result, decisionLog, safe } = planNextDirection(agent, graph, mySnake, otherSnake, food, {
      intuitionWeight: 0.6,
      safetyDelta: 2,
    });

    // Update stats
    const stats = {
      nodesVisited: result.visitedSet?.size || 0,
      pathLength: result.path?.length || 0,
      pathCost: result.pathCost,
      planningTime: result.planningTime,
      decisionLog,
      safe,
    };

    if (which === 1) setPlayer1Stats(stats);
    else setPlayer2Stats(stats);

    if (showVisualization) {
      setVisualization(result);
    }

    return direction;
  }, [snake1, snake2, food, showVisualization]);

  // Game loop
  const gameLoop = useCallback(() => {
    // Move Player 1 (CPU)
    const cpuDirection1 = moveCPU(1);
    const newHead1 = {
      x: snake1[0].x + cpuDirection1.dx,
      y: snake1[0].y + cpuDirection1.dy,
    };

    // Move Player 2 (CPU)
    const cpuDirection2 = moveCPU(2);
    const newHead2 = {
      x: snake2[0].x + cpuDirection2.dx,
      y: snake2[0].y + cpuDirection2.dy,
    };

    setDirection1(cpuDirection1);
    setDirection2(cpuDirection2);

    // Check wall collisions first
    const hitWall1 = newHead1.x < 0 || newHead1.x >= GRID_WIDTH || 
                     newHead1.y < 0 || newHead1.y >= GRID_HEIGHT;
    const hitWall2 = newHead2.x < 0 || newHead2.x >= GRID_WIDTH || 
                     newHead2.y < 0 || newHead2.y >= GRID_HEIGHT;

    if (hitWall1 || hitWall2) {
      setGameState('gameover');
      
      if (hitWall1 && hitWall2) {
        toast.error('Both players hit walls! It\'s a tie!');
      } else if (hitWall1) {
        toast.error('Player 1 hit the wall! CPU wins!');
      } else {
        toast.success('CPU hit the wall! Player 1 wins!');
      }
      
      return;
    }

    // Check if food will be eaten (needed for collision logic)
    const willEat1 = newHead1.x === food.x && newHead1.y === food.y;
    const willEat2 = newHead2.x === food.x && newHead2.y === food.y;

    // Check self-collision (exclude tail unless eating food)
    // If not eating, tail will move away, so we can't hit it
    const checkSelfCollision = (head, snake, willEat) => {
      // If eating food, check entire body. If not, exclude tail (it will move)
      const bodyToCheck = willEat ? snake : snake.slice(0, -1);
      return bodyToCheck.some(seg => seg.x === head.x && seg.y === head.y);
    };

    const hitSelf1 = checkSelfCollision(newHead1, snake1, willEat1);
    const hitSelf2 = checkSelfCollision(newHead2, snake2, willEat2);

    if (hitSelf1 || hitSelf2) {
      setGameState('gameover');
      
      if (hitSelf1 && hitSelf2) {
        toast.error('Both players hit themselves! It\'s a tie!');
      } else if (hitSelf1) {
        toast.error('Player 1 hit itself! CPU wins!');
      } else {
        toast.success('CPU hit itself! Player 1 wins!');
      }
      
      return;
    }

    // Check opponent collision
    const hitOpponent1 = snake2.some(seg => seg.x === newHead1.x && seg.y === newHead1.y);
    const hitOpponent2 = snake1.some(seg => seg.x === newHead2.x && seg.y === newHead2.y);

    if (hitOpponent1 || hitOpponent2) {
      setGameState('gameover');
      
      if (hitOpponent1 && hitOpponent2) {
        toast.error('Head-to-head collision! It\'s a tie!');
      } else if (hitOpponent1) {
        toast.error('Player 1 hit CPU! CPU wins!');
      } else {
        toast.success('CPU hit Player 1! Player 1 wins!');
      }
      
      return;
    }

    // No collisions - update snakes
    const newSnake1 = [newHead1, ...snake1];
    const newSnake2 = [newHead2, ...snake2];

    // Handle food and growth
    if (willEat1) {
      setScore1(s => s + 1);
      toast.success('Player 1 scored!');
      setFood(generateFood());
      // Snake grows - don't remove tail
    } else {
      newSnake1.pop(); // Remove tail
    }

    if (willEat2) {
      setScore2(s => s + 1);
      toast.info('CPU scored!');
      if (!willEat1) { // Only generate new food if not already done
        setFood(generateFood());
      }
      // Snake grows - don't remove tail
    } else {
      newSnake2.pop(); // Remove tail
    }

    setSnake1(newSnake1);
    setSnake2(newSnake2);
  }, [snake1, snake2, direction1, direction2, food, moveCPU, generateFood]);

  // Start/pause/reset game
  const handleStart = () => {
    if (gameState === 'gameover') {
      handleReset();
    }
    setGameState('playing');
    toast.success('Game started!');
  };

  const handlePause = () => {
    setGameState('paused');
    toast.info('Game paused');
  };

  const handleReset = () => {
    setGameState('ready');
    setSnake1([{ x: 5, y: 10 }]);
    setSnake2([{ x: 24, y: 10 }]);
    setDirection1({ dx: 1, dy: 0 });
    setDirection2({ dx: -1, dy: 0 });
    setFood({ x: 15, y: 10 });
    setScore1(0);
    setScore2(0);
    setVisualization(null);
    setPlayer1Stats({});
    setPlayer2Stats({});
    agent2Ref.current.clearPath();
    toast.info('Game reset');
  };

  // Game loop effect
  useEffect(() => {
    if (gameState === 'playing') {
      gameLoopRef.current = setInterval(gameLoop, gameSpeed);
    } else {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    }

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [gameState, gameSpeed, gameLoop]);

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6 text-center">
          <h1 className="text-4xl font-bold mb-2 text-gradient-primary">
            Algorithm Snake Duel
          </h1>
          <p className="text-muted-foreground">
            Visualize pathfinding algorithms in real-time snake combat
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <GameBoard
              width={GRID_WIDTH}
              height={GRID_HEIGHT}
              snake1={snake1}
              snake2={snake2}
              food={food}
              visualization={visualization}
              showVisualization={showVisualization}
            />
          </div>

          <div className="space-y-4">
            <Controls
              player1Algorithm={player1Algorithm}
              player2Algorithm={player2Algorithm}
              onPlayer1AlgorithmChange={setPlayer1Algorithm}
              onPlayer2AlgorithmChange={setPlayer2Algorithm}
              gameSpeed={gameSpeed}
              onGameSpeedChange={setGameSpeed}
              showVisualization={showVisualization}
              onShowVisualizationChange={setShowVisualization}
              onStart={handleStart}
              onPause={handlePause}
              onReset={handleReset}
              isPlaying={gameState === 'playing'}
              planInterval={planInterval}
              onPlanIntervalChange={setPlanInterval}
            />

            <StatsPanel
              stats={{
                score1,
                score2,
                player1Stats,
                player2Stats,
                gameState,
              }}
            />
          </div>
        </div>

        <footer className="mt-6 text-center text-sm text-muted-foreground">
          <p>Computer vs Computer mode — both players are controlled by selected algorithms</p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
