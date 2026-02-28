'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { ScrollArea } from '@/components/ui/scroll-area'
import { VscLightbulb } from 'react-icons/vsc'

interface Change {
  title?: string
  category?: string
  summary?: string
  detail?: string
  before_snippet?: string
  after_snippet?: string
}

interface ChangeExplanationsProps {
  changes: Change[]
}

const CATEGORY_COLORS: Record<string, string> = {
  component: 'bg-[hsl(190,81%,67%)]/20 text-[hsl(190,81%,67%)] border-[hsl(190,81%,67%)]/30',
  hooks: 'bg-[hsl(261,100%,75%)]/20 text-[hsl(261,100%,75%)] border-[hsl(261,100%,75%)]/30',
  performance: 'bg-[hsl(80,76%,53%)]/20 text-[hsl(80,76%,53%)] border-[hsl(80,76%,53%)]/30',
  syntax: 'bg-[hsl(35,100%,50%)]/20 text-[hsl(35,100%,50%)] border-[hsl(35,100%,50%)]/30',
  redundancy: 'bg-[hsl(338,95%,56%)]/20 text-[hsl(338,95%,56%)] border-[hsl(338,95%,56%)]/30',
}

function getCategoryColor(category?: string): string {
  if (!category) return 'bg-secondary text-secondary-foreground border-border'
  const key = category.toLowerCase()
  return CATEGORY_COLORS[key] ?? 'bg-secondary text-secondary-foreground border-border'
}

export default function ChangeExplanations({ changes }: ChangeExplanationsProps) {
  const safeChanges = Array.isArray(changes) ? changes : []

  if (safeChanges.length === 0) return null

  return (
    <Card className="border border-border bg-card">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <VscLightbulb className="w-4 h-4 text-[hsl(52,100%,62%)]" />
        <span className="font-mono text-sm font-semibold text-foreground">Changes Applied</span>
        <span className="font-mono text-xs text-muted-foreground ml-auto">{safeChanges.length} changes</span>
      </div>
      <CardContent className="p-0">
        <Accordion type="multiple">
          {safeChanges.map((change, idx) => (
            <AccordionItem key={idx} value={`change-${idx}`} className="border-b border-border last:border-b-0">
              <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-secondary/30 transition-colors">
                <div className="flex items-center gap-3 text-left flex-1 mr-2">
                  <Badge variant="outline" className={`font-mono text-[10px] px-1.5 py-0 ${getCategoryColor(change?.category)}`}>
                    {change?.category ?? 'general'}
                  </Badge>
                  <div className="flex-1 min-w-0">
                    <div className="font-mono text-sm text-foreground truncate">{change?.title ?? 'Optimization'}</div>
                    <div className="font-mono text-xs text-muted-foreground truncate">{change?.summary ?? ''}</div>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <div className="space-y-3">
                  {change?.detail && (
                    <p className="font-mono text-xs text-muted-foreground leading-relaxed">{change.detail}</p>
                  )}
                  {(change?.before_snippet || change?.after_snippet) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {change?.before_snippet && (
                        <div>
                          <span className="font-mono text-[10px] text-[hsl(338,95%,56%)] uppercase tracking-wider">Before</span>
                          <ScrollArea className="max-h-[200px]">
                            <pre className="mt-1 p-2 bg-secondary/50 border border-border font-mono text-xs text-foreground/80 whitespace-pre overflow-x-auto">{change.before_snippet}</pre>
                          </ScrollArea>
                        </div>
                      )}
                      {change?.after_snippet && (
                        <div>
                          <span className="font-mono text-[10px] text-[hsl(80,76%,53%)] uppercase tracking-wider">After</span>
                          <ScrollArea className="max-h-[200px]">
                            <pre className="mt-1 p-2 bg-secondary/50 border border-border font-mono text-xs text-foreground whitespace-pre overflow-x-auto">{change.after_snippet}</pre>
                          </ScrollArea>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  )
}
