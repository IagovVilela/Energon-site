type Tick = (now: number) => void;

const ticks = new Set<Tick>();
let frame = 0;

function loop(now: number) {
  frame = 0;
  ticks.forEach((tick) => tick(now));
  if (ticks.size > 0) frame = requestAnimationFrame(loop);
}

export function subscribeRaf(tick: Tick) {
  ticks.add(tick);
  if (!frame) frame = requestAnimationFrame(loop);
  return () => {
    ticks.delete(tick);
    if (ticks.size === 0 && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}
