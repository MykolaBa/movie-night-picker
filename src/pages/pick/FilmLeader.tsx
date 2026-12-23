// The start of an old reel: a hand sweeping round a target, as before the
// countdown. Only a picture; the words next to it say what is going on.
export function FilmLeader() {
  return (
    <div aria-hidden="true" className="relative size-44 sm:size-56">
      <div className="absolute inset-3 overflow-hidden rounded-full">
        <div className="size-full animate-leader bg-conic from-transparent from-25% to-gold/45 motion-reduce:animate-none" />
      </div>
      <div className="absolute inset-0 rounded-full border-2 border-white/70" />
      <div className="absolute inset-3 rounded-full border-2 border-white/70" />
      <div className="absolute left-1/2 top-1/2 h-px w-[130%] -translate-x-1/2 bg-white/35" />
      <div className="absolute left-1/2 top-1/2 h-[115%] w-px -translate-y-1/2 bg-white/35" />
    </div>
  )
}
