'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { VscArrowDown, VscGraph, VscSymbolRuler, VscCheck } from 'react-icons/vsc'

interface Metrics {
  original_lines: number
  optimized_lines: number
  reduction_percentage: number
  complexity_before: number
  complexity_after: number
  optimizations_count: number
}

interface MetricsRowProps {
  metrics: Metrics
}

export default function MetricsRow({ metrics }: MetricsRowProps) {
  const cards = [
    {
      icon: <VscArrowDown className="w-4 h-4" />,
      label: 'Lines Reduced',
      value: `${metrics?.original_lines ?? 0} \u2192 ${metrics?.optimized_lines ?? 0}`,
      color: 'text-[hsl(190,81%,67%)]',
    },
    {
      icon: <VscGraph className="w-4 h-4" />,
      label: 'Reduction',
      value: `${(metrics?.reduction_percentage ?? 0).toFixed(1)}%`,
      color: 'text-[hsl(80,76%,53%)]',
    },
    {
      icon: <VscSymbolRuler className="w-4 h-4" />,
      label: 'Complexity',
      value: `${metrics?.complexity_before ?? 0} \u2192 ${metrics?.complexity_after ?? 0}`,
      color: 'text-[hsl(261,100%,75%)]',
    },
    {
      icon: <VscCheck className="w-4 h-4" />,
      label: 'Optimizations',
      value: `${metrics?.optimizations_count ?? 0}`,
      color: 'text-[hsl(52,100%,62%)]',
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => (
        <Card key={card.label} className="border border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className={card.color}>{card.icon}</span>
              <span className="font-mono text-xs text-muted-foreground">{card.label}</span>
            </div>
            <div className={`font-mono text-lg font-bold ${card.color}`}>{card.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
