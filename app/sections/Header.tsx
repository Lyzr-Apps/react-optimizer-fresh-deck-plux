'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { VscCode, VscAdd, VscHistory } from 'react-icons/vsc'

interface HeaderProps {
  hasResults: boolean
  showSidebar: boolean
  onNewOptimization: () => void
  onToggleSidebar: () => void
}

export default function Header({ hasResults, showSidebar, onNewOptimization, onToggleSidebar }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 hover:bg-secondary transition-colors"
          title="Toggle history"
        >
          <VscHistory className="w-4 h-4 text-muted-foreground" />
        </button>
        <div className="flex items-center gap-2">
          <VscCode className="w-5 h-5 text-primary" />
          <span className="font-mono font-bold text-base text-foreground tracking-tight">ReactOptimizer</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {hasResults && (
          <Button variant="ghost" size="sm" onClick={onNewOptimization} className="font-mono text-xs gap-1.5">
            <VscAdd className="w-3.5 h-3.5" />
            New Optimization
          </Button>
        )}
      </div>
    </header>
  )
}
