'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { VscStarFull } from 'react-icons/vsc'

interface BestPractice {
  category?: string
  recommendation?: string
  description?: string
}

interface BestPracticesProps {
  practices: BestPractice[]
}

const PRACTICE_COLORS: Record<string, string> = {
  performance: 'bg-[hsl(80,76%,53%)]/20 text-[hsl(80,76%,53%)] border-[hsl(80,76%,53%)]/30',
  readability: 'bg-[hsl(190,81%,67%)]/20 text-[hsl(190,81%,67%)] border-[hsl(190,81%,67%)]/30',
  maintainability: 'bg-[hsl(261,100%,75%)]/20 text-[hsl(261,100%,75%)] border-[hsl(261,100%,75%)]/30',
}

function getPracticeColor(category?: string): string {
  if (!category) return 'bg-secondary text-secondary-foreground border-border'
  const key = category.toLowerCase()
  return PRACTICE_COLORS[key] ?? 'bg-secondary text-secondary-foreground border-border'
}

export default function BestPractices({ practices }: BestPracticesProps) {
  const safePractices = Array.isArray(practices) ? practices : []

  if (safePractices.length === 0) return null

  return (
    <Card className="border border-border bg-card">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <VscStarFull className="w-4 h-4 text-[hsl(52,100%,62%)]" />
        <span className="font-mono text-sm font-semibold text-foreground">Best Practices</span>
      </div>
      <CardContent className="p-4 space-y-3">
        {safePractices.map((practice, idx) => (
          <div key={idx} className="flex gap-3 p-3 bg-secondary/30 border border-border">
            <div className="flex-shrink-0 mt-0.5">
              <div className="w-1.5 h-1.5 bg-[hsl(80,76%,53%)] mt-1.5" />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-sm text-foreground font-medium">{practice?.recommendation ?? 'Recommendation'}</span>
                <Badge variant="outline" className={`font-mono text-[10px] px-1.5 py-0 ${getPracticeColor(practice?.category)}`}>
                  {practice?.category ?? 'general'}
                </Badge>
              </div>
              {practice?.description && (
                <p className="font-mono text-xs text-muted-foreground leading-relaxed">{practice.description}</p>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
