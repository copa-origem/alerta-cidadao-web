import { BottomNav } from "@/components/bottom-nav"

import MapWithProblems from "@/components/MapWithProblems"

export default function ExplorarPage() {
  return (
    <div className="flex h-screen flex-col">
      <div className="flex-1 relative">
        <div className="absolute inset-0 bg-muted">
          <MapWithProblems />
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
