/**
 * AI Engine — heuristic layer on top of existing algorithms
 * - Keeps algorithm implementations intact (calls Agent.plan)
 * - Adds collision prediction, alternate-route search among neighbors
 * - Computes a lightweight "intuition score" to prefer open, safer paths
 */

function distance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function countNearbyObstacles(graph, pos, radius = 2) {
  let count = 0;
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const nx = pos.x + dx;
      const ny = pos.y + dy;
      if (!graph.isValid(nx, ny)) {
        count += 1; // treat out-of-bounds as obstacle
      } else if (graph.isObstacle(nx, ny)) {
        count += 1;
      }
    }
  }
  return count;
}

export function planNextDirection(agent, graph, snake, opponentSnake, food, options = {}) {
  // Options
  const { allowTailAsFree = true, intuitionWeight = 0.5, safetyDelta = 2 } = options;

  const head = snake[0];
  const opponentHead = opponentSnake[0];

  // Mark obstacles on the graph copy (we'll mutate and clear)
  // Mark all body segments as obstacles (excluding head)
  snake.forEach(seg => graph.addObstacle(seg.x, seg.y));
  opponentSnake.forEach(seg => graph.addObstacle(seg.x, seg.y));

  // Primary plan from current head to food
  const primary = agent.plan(graph, head.x, head.y, food.x, food.y);

  const primaryNext = primary.path && primary.path.length > 1 ? primary.path[1] : null;
  const primaryCost = primary.pathCost ?? Infinity;

  // Helper to check immediate collision at a position
  const isCollisionAt = (pos) => {
    if (!pos) return true;
    // wall
    if (!graph.isValid(pos.x, pos.y)) return true;
    // into any current body segment
    if (snake.some(seg => seg.x === pos.x && seg.y === pos.y)) return true;
    if (opponentSnake.some(seg => seg.x === pos.x && seg.y === pos.y)) return true;
    return false;
  };

  // If primary next is safe and not colliding with opponent immediate head, choose it
  if (primaryNext && !isCollisionAt(primaryNext) && !(opponentHead.x === primaryNext.x && opponentHead.y === primaryNext.y)) {
    // clear obstacles and return
    graph.clear();
    return { direction: { dx: primaryNext.x - head.x, dy: primaryNext.y - head.y }, result: primary, decisionLog: ['primary_ok'], safe: true };
  }

  // Otherwise explore neighbor moves (up to 4)
  const neighbors = [
    { dx: 0, dy: -1 },
    { dx: 1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
  ];

  const candidates = [];

  for (const dir of neighbors) {
    const nx = head.x + dir.dx;
    const ny = head.y + dir.dy;
    const pos = { x: nx, y: ny };

    if (!graph.isValid(nx, ny)) continue;
    // avoid immediate collision with bodies
    if (snake.some(seg => seg.x === nx && seg.y === ny)) continue;
    if (opponentSnake.some(seg => seg.x === nx && seg.y === ny)) continue;

    // Temporarily set start at neighbor and plan to food
    const plan = agent.plan(graph, nx, ny, food.x, food.y);
    const pathCost = plan.pathCost ?? Infinity;

    // compute intuition: fewer nearby obstacles and larger opponent distance is better
    const obstacleCount = countNearbyObstacles(graph, pos, 2);
    const oppDist = distance(pos, opponentHead);
    const intuitionScore = obstacleCount - Math.max(0, 6 - oppDist); // lower better

    const score = pathCost + intuitionWeight * intuitionScore;

    candidates.push({ dir, pos, plan, pathCost, intuitionScore, score });
  }

  // Choose candidate with minimal score but allow similar-cost paths (safetyDelta)
  candidates.sort((a, b) => a.score - b.score);

  let chosen = null;

  if (candidates.length > 0) {
    // Accept candidate if its raw pathCost is within safetyDelta of primaryCost (or primaryCost infinite)
    const best = candidates[0];
    if (best.pathCost <= primaryCost + safetyDelta || !isFinite(primaryCost)) {
      chosen = best;
    }
  }

  // If nothing chosen, fallback to primaryNext (even if risky)
  if (!chosen && primaryNext) {
    graph.clear();
    return { direction: { dx: primaryNext.x - head.x, dy: primaryNext.y - head.y }, result: primary, decisionLog: ['fallback_primary'], safe: !isCollisionAt(primaryNext) };
  }

  if (chosen) {
    graph.clear();
    const d = { dx: chosen.pos.x - head.x, dy: chosen.pos.y - head.y };
    const log = [
      'chose_alternate',
      `pathCost:${chosen.pathCost}`,
      `intuition:${chosen.intuitionScore}`,
    ];
    return { direction: d, result: chosen.plan, decisionLog: log, safe: true };
  }

  // Last resort: clear and return no-move (stall)
  graph.clear();
  return { direction: { dx: 0, dy: 0 }, result: primary, decisionLog: ['no_move'], safe: false };
}

export default { planNextDirection };
