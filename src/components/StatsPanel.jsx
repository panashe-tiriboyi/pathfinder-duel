import { Card } from './ui/card';
import { Badge } from './ui/badge';

export const StatsPanel = ({ stats }) => {
  const {
    score1 = 0,
    score2 = 0,
    player1Stats = {},
    player2Stats = {},
    gameState = 'ready',
  } = stats;

  return (
    <Card className="p-6 space-y-4">
      <div>
        <h2 className="text-xl font-bold mb-4">Game Stats</h2>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center p-3 bg-muted rounded-lg">
            <div className="text-sm text-muted-foreground">Player 1</div>
            <div className="text-2xl font-bold text-player1">{score1}</div>
          </div>
          <div className="text-center p-3 bg-muted rounded-lg">
            <div className="text-sm text-muted-foreground">CPU</div>
            <div className="text-2xl font-bold text-player2">{score2}</div>
          </div>
        </div>

        <div className="space-y-2">
          <Badge variant={gameState === 'playing' ? 'default' : 'secondary'}>
            {gameState.toUpperCase()}
          </Badge>
        </div>
      </div>

      <div className="border-t border-border pt-4">
        <h3 className="font-semibold mb-2 text-player1">Player 1 Pathfinding</h3>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Nodes Visited:</span>
            <span>{player1Stats.nodesVisited || 0}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Path Length:</span>
            <span>{player1Stats.pathLength || 0}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Path Cost:</span>
            <span>{player1Stats.pathCost?.toFixed(1) || '0.0'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Planning Time:</span>
            <span>{player1Stats.planningTime?.toFixed(2) || '0.00'}ms</span>
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-4">
        <h3 className="font-semibold mb-2 text-player2">CPU Pathfinding</h3>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Nodes Visited:</span>
            <span>{player2Stats.nodesVisited || 0}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Path Length:</span>
            <span>{player2Stats.pathLength || 0}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Path Cost:</span>
            <span>{player2Stats.pathCost?.toFixed(1) || '0.0'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Planning Time:</span>
            <span>{player2Stats.planningTime?.toFixed(2) || '0.00'}ms</span>
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-4">
        <h3 className="font-semibold mb-2">Legend</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-player1 rounded"></div>
            <span>Player 1</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-player2 rounded"></div>
            <span>CPU</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-visited opacity-30 rounded"></div>
            <span>Visited Nodes</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-path rounded"></div>
            <span>Planned Path</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-frontier rounded"></div>
            <span>Food</span>
          </div>
        </div>
      </div>
    </Card>
  );
};
