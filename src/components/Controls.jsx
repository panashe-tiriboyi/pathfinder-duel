import { Button } from './ui/button';
import { Card } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { Switch } from './ui/switch';

const algorithms = [
  { value: 'dijkstra', label: 'Dijkstra', desc: 'Binary heap, O((V+E)logV)' },
  { value: 'astar', label: 'A*', desc: 'Heuristic-guided, O(ElogV)' },
  { value: 'bellman-ford', label: 'Bellman-Ford', desc: 'Handles negative weights, O(VE)' },
  { value: 'floyd-warshall', label: 'Floyd-Warshall', desc: 'All-pairs, O(V³)' },
];

export const Controls = ({
  player1Algorithm,
  player2Algorithm,
  onPlayer1AlgorithmChange,
  onPlayer2AlgorithmChange,
  gameSpeed,
  onGameSpeedChange,
  showVisualization,
  onShowVisualizationChange,
  onStart,
  onPause,
  onReset,
  isPlaying,
  planInterval,
  onPlanIntervalChange,
}) => {
  return (
    <Card className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-4 text-gradient-primary">Game Controls</h2>
        
        <div className="space-y-4">
          <div className="flex gap-2">
            <Button 
              onClick={onStart} 
              disabled={isPlaying}
              className="flex-1"
              variant="default"
            >
              {isPlaying ? 'Playing' : 'Start'}
            </Button>
            <Button 
              onClick={onPause} 
              disabled={!isPlaying}
              className="flex-1"
              variant="secondary"
            >
              Pause
            </Button>
            <Button 
              onClick={onReset}
              className="flex-1"
              variant="destructive"
            >
              Reset
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <Label className="text-player1">Player 1 Algorithm (You)</Label>
          <Select value={player1Algorithm} onValueChange={onPlayer1AlgorithmChange}>
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {algorithms.map(algo => (
                <SelectItem key={algo.value} value={algo.value}>
                  <div>
                    <div className="font-semibold">{algo.label}</div>
                    <div className="text-xs text-muted-foreground">{algo.desc}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-player2">Player 2 Algorithm (CPU)</Label>
          <Select value={player2Algorithm} onValueChange={onPlayer2AlgorithmChange}>
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {algorithms.map(algo => (
                <SelectItem key={algo.value} value={algo.value}>
                  <div>
                    <div className="font-semibold">{algo.label}</div>
                    <div className="text-xs text-muted-foreground">{algo.desc}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <Label>Game Speed: {gameSpeed}ms</Label>
          <Slider
            value={[gameSpeed]}
            onValueChange={([value]) => onGameSpeedChange(value)}
            min={50}
            max={500}
            step={50}
            className="mt-2"
          />
        </div>

        <div>
          <Label>CPU Replan Interval: {planInterval}ms</Label>
          <Slider
            value={[planInterval]}
            onValueChange={([value]) => onPlanIntervalChange(value)}
            min={100}
            max={2000}
            step={100}
            className="mt-2"
          />
        </div>

        <div className="flex items-center justify-between">
          <Label>Show Path Visualization</Label>
          <Switch
            checked={showVisualization}
            onCheckedChange={onShowVisualizationChange}
          />
        </div>
      </div>
    </Card>
  );
};
