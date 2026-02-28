'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { VscPlay, VscCode } from 'react-icons/vsc'

interface CodeInputProps {
  code: string
  focusArea: string
  loading: boolean
  compact: boolean
  onCodeChange: (code: string) => void
  onFocusAreaChange: (area: string) => void
  onSubmit: () => void
}

const FOCUS_AREAS = ['All', 'Components', 'Hooks', 'Performance', 'Syntax']

export default function CodeInput({
  code,
  focusArea,
  loading,
  compact,
  onCodeChange,
  onFocusAreaChange,
  onSubmit,
}: CodeInputProps) {
  const lineCount = code ? code.split('\n').length : 1

  if (compact) {
    return (
      <Card className="border border-border bg-card">
        <CardContent className="p-3">
          <div className="flex items-center gap-3">
            <VscCode className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="font-mono text-xs text-muted-foreground truncate flex-1">
              {code.split('\n')[0]?.slice(0, 80) ?? 'Code input'}...
            </span>
            <span className="text-xs text-muted-foreground flex-shrink-0">{lineCount} lines</span>
            <Button variant="ghost" size="sm" className="font-mono text-xs" onClick={onSubmit} disabled={loading}>
              Re-optimize
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card className="border border-border bg-card">
        <CardContent className="p-0">
          <div className="flex items-center px-3 py-2 border-b border-border bg-secondary/30">
            <span className="font-mono text-xs text-muted-foreground">input.tsx</span>
            <span className="ml-auto font-mono text-xs text-muted-foreground">{lineCount} lines</span>
          </div>
          <div className="flex">
            <div className="py-3 px-2 text-right select-none border-r border-border bg-secondary/20 min-w-[3rem]">
              {Array.from({ length: Math.max(lineCount, 20) }, (_, i) => (
                <div key={i} className="font-mono text-xs text-muted-foreground leading-5 h-5">
                  {i + 1}
                </div>
              ))}
            </div>
            <textarea
              value={code}
              onChange={(e) => onCodeChange(e.target.value)}
              placeholder="Paste your React code here..."
              className="flex-1 bg-transparent text-foreground font-mono text-sm p-3 resize-none outline-none min-h-[400px] leading-5 placeholder:text-muted-foreground/50"
              spellCheck={false}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3 flex-wrap">
        <span className="font-mono text-xs text-muted-foreground">Focus:</span>
        <div className="flex gap-1.5 flex-wrap">
          {FOCUS_AREAS.map((area) => (
            <button
              key={area}
              onClick={() => onFocusAreaChange(area)}
              className={`font-mono text-xs px-3 py-1.5 border transition-colors ${focusArea === area ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary border-border text-muted-foreground hover:text-foreground hover:border-muted-foreground'}`}
            >
              {area}
            </button>
          ))}
        </div>
      </div>

      <Button
        onClick={onSubmit}
        disabled={!code.trim() || loading}
        className="w-full font-mono text-sm gap-2 bg-primary text-primary-foreground hover:bg-primary/90 h-11"
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" style={{ borderRadius: '50%' }} />
            Optimizing...
          </>
        ) : (
          <>
            <VscPlay className="w-4 h-4" />
            Optimize Code
          </>
        )}
      </Button>
    </div>
  )
}
