'use client'

import React, { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { copyToClipboard } from '@/lib/clipboard'
import { VscCopy, VscCheck, VscDiff } from 'react-icons/vsc'

interface CodeComparisonProps {
  originalCode: string
  optimizedCode: string
}

function tokenize(line: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = []
  const keywords = /\b(import|export|default|function|const|let|var|return|if|else|from|async|await|class|extends|new|this|typeof|interface|type|useState|useEffect|useCallback|useMemo|useRef|React)\b/g
  const stringRegex = /(["'`])(?:(?!\1|\\).|\\.)*\1/g
  const commentRegex = /(\/\/.*$|\/\*[\s\S]*?\*\/)/gm
  const jsxTag = /(<\/?[A-Z]\w*|<\/?[a-z][\w-]*)/g

  let lastIndex = 0
  const allMatches: { index: number; length: number; text: string; cls: string }[] = []

  let m: RegExpExecArray | null
  while ((m = commentRegex.exec(line)) !== null) {
    allMatches.push({ index: m.index, length: m[0].length, text: m[0], cls: 'text-[hsl(50,6%,58%)] italic' })
  }
  while ((m = stringRegex.exec(line)) !== null) {
    allMatches.push({ index: m.index, length: m[0].length, text: m[0], cls: 'text-[hsl(52,100%,62%)]' })
  }
  while ((m = keywords.exec(line)) !== null) {
    allMatches.push({ index: m.index, length: m[0].length, text: m[0], cls: 'text-[hsl(338,95%,56%)]' })
  }
  while ((m = jsxTag.exec(line)) !== null) {
    allMatches.push({ index: m.index, length: m[0].length, text: m[0], cls: 'text-[hsl(190,81%,67%)]' })
  }

  allMatches.sort((a, b) => a.index - b.index)

  const used = new Set<number>()
  const filtered = allMatches.filter((match) => {
    for (let i = match.index; i < match.index + match.length; i++) {
      if (used.has(i)) return false
    }
    for (let i = match.index; i < match.index + match.length; i++) {
      used.add(i)
    }
    return true
  })

  lastIndex = 0
  filtered.forEach((match, i) => {
    if (match.index > lastIndex) {
      tokens.push(<span key={`t-${i}`}>{line.slice(lastIndex, match.index)}</span>)
    }
    tokens.push(
      <span key={`m-${i}`} className={match.cls}>
        {match.text}
      </span>
    )
    lastIndex = match.index + match.length
  })
  if (lastIndex < line.length) {
    tokens.push(<span key="end">{line.slice(lastIndex)}</span>)
  }
  if (tokens.length === 0) {
    tokens.push(<span key="raw">{line}</span>)
  }

  return tokens
}

function CodePane({
  title,
  code,
  muted,
  showCopy,
}: {
  title: string
  code: string
  muted?: boolean
  showCopy?: boolean
}) {
  const [copied, setCopied] = useState(false)
  const lines = (code || '').split('\n')

  const handleCopy = async () => {
    const ok = await copyToClipboard(code || '')
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="flex-1 min-w-0">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-secondary/30">
        <span className="font-mono text-xs text-muted-foreground">{title}</span>
        {showCopy && (
          <Button variant="ghost" size="sm" onClick={handleCopy} className="h-6 px-2 font-mono text-xs gap-1">
            {copied ? <VscCheck className="w-3 h-3 text-[hsl(80,76%,53%)]" /> : <VscCopy className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy'}
          </Button>
        )}
      </div>
      <ScrollArea className="h-[400px]">
        <div className={`flex ${muted ? 'opacity-60' : ''}`}>
          <div className="py-2 px-2 text-right select-none border-r border-border bg-secondary/20 min-w-[3rem] flex-shrink-0">
            {lines.map((_, i) => (
              <div key={i} className="font-mono text-xs text-muted-foreground leading-5 h-5">
                {i + 1}
              </div>
            ))}
          </div>
          <pre className="flex-1 py-2 px-3 overflow-x-auto">
            {lines.map((line, i) => (
              <div key={i} className="font-mono text-xs leading-5 h-5 whitespace-pre text-foreground">
                {tokenize(line)}
              </div>
            ))}
          </pre>
        </div>
      </ScrollArea>
    </div>
  )
}

export default function CodeComparison({ originalCode, optimizedCode }: CodeComparisonProps) {
  const [view, setView] = useState<'split' | 'diff'>('split')

  return (
    <Card className="border border-border bg-card overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border">
        <VscDiff className="w-4 h-4 text-muted-foreground" />
        <span className="font-mono text-xs text-muted-foreground">Code Comparison</span>
        <div className="ml-auto flex gap-1">
          <button
            onClick={() => setView('split')}
            className={`font-mono text-xs px-2 py-1 border transition-colors ${view === 'split' ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}
          >
            Split
          </button>
          <button
            onClick={() => setView('diff')}
            className={`font-mono text-xs px-2 py-1 border transition-colors ${view === 'diff' ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}
          >
            Diff
          </button>
        </div>
      </div>
      <CardContent className="p-0">
        {view === 'split' ? (
          <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-border">
            <CodePane title="original.tsx" code={originalCode} muted />
            <CodePane title="optimized.tsx" code={optimizedCode} showCopy />
          </div>
        ) : (
          <DiffView originalCode={originalCode} optimizedCode={optimizedCode} />
        )}
      </CardContent>
    </Card>
  )
}

function DiffView({ originalCode, optimizedCode }: { originalCode: string; optimizedCode: string }) {
  const origLines = (originalCode || '').split('\n')
  const optLines = (optimizedCode || '').split('\n')
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const ok = await copyToClipboard(optimizedCode || '')
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const maxLen = Math.max(origLines.length, optLines.length)

  return (
    <div>
      <div className="flex items-center justify-end px-3 py-1.5 border-b border-border bg-secondary/30">
        <Button variant="ghost" size="sm" onClick={handleCopy} className="h-6 px-2 font-mono text-xs gap-1">
          {copied ? <VscCheck className="w-3 h-3 text-[hsl(80,76%,53%)]" /> : <VscCopy className="w-3 h-3" />}
          {copied ? 'Copied' : 'Copy optimized'}
        </Button>
      </div>
      <ScrollArea className="h-[400px]">
        <div className="flex">
          <div className="py-2 px-2 text-right select-none border-r border-border bg-secondary/20 min-w-[3rem] flex-shrink-0">
            {Array.from({ length: maxLen }, (_, i) => (
              <div key={i} className="font-mono text-xs text-muted-foreground leading-5 h-5">
                {i + 1}
              </div>
            ))}
          </div>
          <pre className="flex-1 py-2 overflow-x-auto">
            {Array.from({ length: maxLen }, (_, i) => {
              const orig = origLines[i] ?? ''
              const opt = optLines[i] ?? ''
              const isRemoved = i < origLines.length && (i >= optLines.length || orig !== opt)
              const isAdded = i < optLines.length && (i >= origLines.length || orig !== opt)
              const displayLine = i < optLines.length ? opt : orig

              let bgClass = ''
              if (isAdded && i < optLines.length) bgClass = 'bg-[hsl(80,76%,53%)]/10'
              else if (isRemoved && i >= optLines.length) bgClass = 'bg-[hsl(338,95%,56%)]/10'

              return (
                <div key={i} className={`font-mono text-xs leading-5 h-5 px-3 whitespace-pre text-foreground ${bgClass}`}>
                  {tokenize(displayLine)}
                </div>
              )
            })}
          </pre>
        </div>
      </ScrollArea>
    </div>
  )
}
