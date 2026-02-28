'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { VscTrash, VscCode, VscClose, VscHistory } from 'react-icons/vsc'
import Header from './sections/Header'
import CodeInput from './sections/CodeInput'
import MetricsRow from './sections/MetricsRow'
import CodeComparison from './sections/CodeComparison'
import ChangeExplanations from './sections/ChangeExplanations'
import BestPractices from './sections/BestPractices'

const AGENT_ID = '69a27d8599680de146f8c212'

interface Metrics {
  original_lines: number
  optimized_lines: number
  reduction_percentage: number
  complexity_before: number
  complexity_after: number
  optimizations_count: number
}

interface Change {
  title?: string
  category?: string
  summary?: string
  detail?: string
  before_snippet?: string
  after_snippet?: string
}

interface BestPracticeItem {
  category?: string
  recommendation?: string
  description?: string
}

interface OptimizationResult {
  original_code: string
  optimized_code: string
  metrics: Metrics
  changes: Change[]
  best_practices: BestPracticeItem[]
}

interface HistoryEntry {
  id: string
  timestamp: string
  snippet: string
  result: OptimizationResult
}

const SAMPLE_CODE = `import React, { useState, useEffect, useCallback } from 'react';

const UserProfile = ({ userId }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch('/api/users/' + userId)
      .then(res => res.json())
      .then(data => {
        setUser(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [userId]);

  useEffect(() => {
    setPostsLoading(true);
    fetch('/api/users/' + userId + '/posts')
      .then(res => res.json())
      .then(data => {
        setPosts(data);
        setPostsLoading(false);
      })
      .catch(err => {
        console.log(err);
        setPostsLoading(false);
      });
  }, [userId]);

  const handleDelete = useCallback((postId) => {
    fetch('/api/posts/' + postId, { method: 'DELETE' })
      .then(() => {
        const newPosts = posts.filter(p => p.id !== postId);
        setPosts(newPosts);
      });
  }, [posts]);

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="profile">
      <div className="header">
        <img src={user.avatar} alt={user.name} />
        <h1>{user.name}</h1>
        <p>{user.email}</p>
        <p>{user.bio}</p>
      </div>
      <div className="posts">
        <h2>Posts ({posts.length})</h2>
        {postsLoading ? (
          <div>Loading posts...</div>
        ) : (
          <div>
            {posts.map((post) => (
              <div key={post.id} className="post">
                <h3>{post.title}</h3>
                <p>{post.content}</p>
                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                <button onClick={() => handleDelete(post.id)}>Delete</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;`

const SAMPLE_RESULT: OptimizationResult = {
  original_code: SAMPLE_CODE,
  optimized_code: `import React, { useCallback } from 'react';
import { useFetch } from './hooks/useFetch';

const UserProfile = ({ userId }: { userId: string }) => {
  const { data: user, loading, error } = useFetch<User>(\`/api/users/\${userId}\`);
  const { data: posts, loading: postsLoading, mutate: mutatePosts } = useFetch<Post[]>(
    \`/api/users/\${userId}/posts\`
  );

  const handleDelete = useCallback(async (postId: string) => {
    await fetch(\`/api/posts/\${postId}\`, { method: 'DELETE' });
    mutatePosts((prev) => prev?.filter((p) => p.id !== postId));
  }, [mutatePosts]);

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error.message}</div>;
  if (!user) return null;

  return (
    <div className="profile">
      <ProfileHeader user={user} />
      <PostList
        posts={posts ?? []}
        loading={postsLoading}
        onDelete={handleDelete}
      />
    </div>
  );
};

const ProfileHeader = React.memo(({ user }: { user: User }) => (
  <div className="header">
    <img src={user.avatar} alt={user.name} />
    <h1>{user.name}</h1>
    <p>{user.email}</p>
    <p>{user.bio}</p>
  </div>
));

const PostList = React.memo(({ posts, loading, onDelete }: PostListProps) => (
  <div className="posts">
    <h2>Posts ({posts.length})</h2>
    {loading ? (
      <div>Loading posts...</div>
    ) : (
      posts.map((post) => (
        <PostCard key={post.id} post={post} onDelete={onDelete} />
      ))
    )}
  </div>
));

const PostCard = React.memo(({ post, onDelete }: PostCardProps) => (
  <div className="post">
    <h3>{post.title}</h3>
    <p>{post.content}</p>
    <time>{new Date(post.createdAt).toLocaleDateString()}</time>
    <button onClick={() => onDelete(post.id)}>Delete</button>
  </div>
));

export default UserProfile;`,
  metrics: {
    original_lines: 72,
    optimized_lines: 52,
    reduction_percentage: 27.8,
    complexity_before: 8,
    complexity_after: 4,
    optimizations_count: 5,
  },
  changes: [
    {
      title: 'Custom Hook Extraction',
      category: 'hooks',
      summary: 'Consolidated duplicate fetch logic into useFetch hook',
      detail: 'Two nearly identical useEffect blocks for fetching user and posts data were extracted into a reusable useFetch custom hook, reducing boilerplate and improving consistency.',
      before_snippet: 'useEffect(() => {\n  setLoading(true);\n  fetch(\'/api/users/\' + userId)\n    .then(res => res.json())\n    .then(data => {\n      setUser(data);\n      setLoading(false);\n    })\n    .catch(err => {\n      setError(err);\n      setLoading(false);\n    });\n}, [userId]);',
      after_snippet: 'const { data: user, loading, error } =\n  useFetch<User>(`/api/users/${userId}`);',
    },
    {
      title: 'Component Decomposition',
      category: 'component',
      summary: 'Split monolithic component into ProfileHeader, PostList, PostCard',
      detail: 'The single large component was decomposed into focused sub-components wrapped with React.memo for render optimization.',
      before_snippet: '<div className="profile">\n  <div className="header">...</div>\n  <div className="posts">...</div>\n</div>',
      after_snippet: '<ProfileHeader user={user} />\n<PostList posts={posts}\n  loading={postsLoading}\n  onDelete={handleDelete} />',
    },
    {
      title: 'Template Literal URLs',
      category: 'syntax',
      summary: 'Replaced string concatenation with template literals',
      detail: 'String concatenation with + operator replaced with ES6 template literals for cleaner, more readable URL construction.',
      before_snippet: "'/api/users/' + userId + '/posts'",
      after_snippet: '`/api/users/${userId}/posts`',
    },
    {
      title: 'Optimized handleDelete Closure',
      category: 'performance',
      summary: 'Removed stale closure dependency on posts array',
      detail: 'The original handleDelete had posts in its dependency array, causing re-creation on every posts change. Using mutatePosts callback pattern eliminates this stale closure problem.',
      before_snippet: 'const handleDelete = useCallback(\n  (postId) => {\n    // posts in deps\n  }, [posts]);',
      after_snippet: 'const handleDelete = useCallback(\n  async (postId) => {\n    mutatePosts(prev => ...)\n  }, [mutatePosts]);',
    },
    {
      title: 'TypeScript Annotations',
      category: 'syntax',
      summary: 'Added type annotations for props and state',
      detail: 'Added proper TypeScript typing for component props, improving IDE support and catching type errors at compile time.',
      before_snippet: 'const UserProfile = ({ userId }) => {',
      after_snippet: 'const UserProfile = ({ userId }: { userId: string }) => {',
    },
  ],
  best_practices: [
    {
      category: 'performance',
      recommendation: 'Use React.memo for presentational components',
      description: 'Components that render the same output for the same props should be wrapped in React.memo to skip unnecessary re-renders.',
    },
    {
      category: 'readability',
      recommendation: 'Extract reusable hooks for data fetching',
      description: 'Custom hooks like useFetch encapsulate loading, error, and data states, reducing boilerplate across components.',
    },
    {
      category: 'maintainability',
      recommendation: 'Keep components under 50 lines',
      description: 'Decompose large components into focused sub-components. Each should have a single responsibility.',
    },
  ],
}

const LOADING_MESSAGES = [
  'Analyzing code structure...',
  'Detecting optimization opportunities...',
  'Applying performance improvements...',
  'Restructuring components...',
  'Generating comparison report...',
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2 font-mono">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm font-mono">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground text-sm font-mono">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [code, setCode] = useState('')
  const [focusArea, setFocusArea] = useState('All')
  const [loading, setLoading] = useState(false)
  const [loadingMsg, setLoadingMsg] = useState('')
  const [result, setResult] = useState<OptimizationResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [showSidebar, setShowSidebar] = useState(false)
  const [sampleMode, setSampleMode] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('react-optimizer-history')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setHistory(parsed)
      }
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    if (history.length > 0) {
      try {
        localStorage.setItem('react-optimizer-history', JSON.stringify(history.slice(0, 20)))
      } catch {
        /* ignore */
      }
    }
  }, [history])

  useEffect(() => {
    if (!loading) return
    let idx = 0
    setLoadingMsg(LOADING_MESSAGES[0])
    const interval = setInterval(() => {
      idx = (idx + 1) % LOADING_MESSAGES.length
      setLoadingMsg(LOADING_MESSAGES[idx])
    }, 2500)
    return () => clearInterval(interval)
  }, [loading])

  const handleSampleToggle = useCallback((checked: boolean) => {
    setSampleMode(checked)
    if (checked) {
      setCode(SAMPLE_CODE)
      setResult(SAMPLE_RESULT)
      setError(null)
    } else {
      setCode('')
      setResult(null)
      setError(null)
    }
  }, [])

  const handleOptimize = useCallback(async () => {
    if (!code.trim()) return
    setLoading(true)
    setError(null)
    setActiveAgentId(AGENT_ID)

    try {
      const message = `Optimize this React code. Focus areas: ${focusArea}.\n\nCode:\n${code}`
      const res = await callAIAgent(message, AGENT_ID)

      if (res.success && res.response?.result) {
        const data = res.response.result as OptimizationResult
        const parsed: OptimizationResult = {
          original_code: data?.original_code ?? code,
          optimized_code: data?.optimized_code ?? '',
          metrics: data?.metrics ?? { original_lines: 0, optimized_lines: 0, reduction_percentage: 0, complexity_before: 0, complexity_after: 0, optimizations_count: 0 },
          changes: Array.isArray(data?.changes) ? data.changes : [],
          best_practices: Array.isArray(data?.best_practices) ? data.best_practices : [],
        }
        setResult(parsed)

        const entry: HistoryEntry = {
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
          snippet: code.split('\n')[0]?.slice(0, 60) ?? 'Code optimization',
          result: parsed,
        }
        setHistory(prev => [entry, ...prev].slice(0, 20))
      } else {
        setError(res.error ?? res.response?.message ?? 'Optimization failed. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [code, focusArea])

  const handleNewOptimization = useCallback(() => {
    setCode('')
    setResult(null)
    setError(null)
    setSampleMode(false)
  }, [])

  const handleLoadHistory = useCallback((entry: HistoryEntry) => {
    setCode(entry.result?.original_code ?? '')
    setResult(entry.result)
    setError(null)
    setSampleMode(false)
    setShowSidebar(false)
  }, [])

  const handleClearHistory = useCallback(() => {
    setHistory([])
    try {
      localStorage.removeItem('react-optimizer-history')
    } catch {
      /* ignore */
    }
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <Header
          hasResults={!!result}
          showSidebar={showSidebar}
          onNewOptimization={handleNewOptimization}
          onToggleSidebar={() => setShowSidebar(prev => !prev)}
        />

        <div className="flex flex-1 overflow-hidden">
          {showSidebar && (
            <aside className="w-72 flex-shrink-0 border-r border-border bg-card flex flex-col">
              <div className="flex items-center justify-between px-3 py-2 border-b border-border">
                <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">History</span>
                <div className="flex gap-1">
                  {history.length > 0 && (
                    <Button variant="ghost" size="sm" onClick={handleClearHistory} className="h-6 w-6 p-0" title="Clear history">
                      <VscTrash className="w-3 h-3" />
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => setShowSidebar(false)} className="h-6 w-6 p-0">
                    <VscClose className="w-3 h-3" />
                  </Button>
                </div>
              </div>
              <ScrollArea className="flex-1">
                {history.length === 0 ? (
                  <div className="p-4 text-center">
                    <VscHistory className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="font-mono text-xs text-muted-foreground">No history yet</p>
                  </div>
                ) : (
                  <div className="p-2 space-y-1">
                    {history.map((entry) => (
                      <button
                        key={entry.id}
                        onClick={() => handleLoadHistory(entry)}
                        className="w-full text-left p-2 hover:bg-secondary/50 transition-colors border border-transparent hover:border-border"
                      >
                        <div className="font-mono text-xs text-foreground truncate">{entry.snippet}</div>
                        <div className="font-mono text-[10px] text-muted-foreground mt-1">
                          {new Date(entry.timestamp).toLocaleString()}
                        </div>
                        {entry.result?.metrics && (
                          <div className="font-mono text-[10px] text-[hsl(80,76%,53%)] mt-0.5">
                            -{(entry.result.metrics.reduction_percentage ?? 0).toFixed(0)}% lines
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </aside>
          )}

          <main className="flex-1 overflow-y-auto">
            <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-4">
              <div className="flex items-center justify-end gap-2">
                <Label htmlFor="sample-toggle" className="font-mono text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={handleSampleToggle} />
              </div>

              {!result && !loading && (
                <div className="space-y-4">
                  <div className="text-center py-6">
                    <VscCode className="w-10 h-10 text-primary mx-auto mb-3" />
                    <h1 className="font-mono text-xl font-bold text-foreground mb-1">Optimize Your React Code</h1>
                    <p className="font-mono text-sm text-muted-foreground max-w-md mx-auto">Paste your React component below. The optimizer will analyze it for performance, readability, and best practice improvements.</p>
                  </div>
                  <CodeInput
                    code={code}
                    focusArea={focusArea}
                    loading={loading}
                    compact={false}
                    onCodeChange={setCode}
                    onFocusAreaChange={setFocusArea}
                    onSubmit={handleOptimize}
                  />
                </div>
              )}

              {loading && (
                <div className="flex flex-col items-center justify-center py-20 space-y-4">
                  <div className="relative w-12 h-12">
                    <div className="absolute inset-0 border-2 border-primary/20" />
                    <div className="absolute inset-0 border-2 border-transparent border-t-primary animate-spin" />
                  </div>
                  <p className="font-mono text-sm text-muted-foreground animate-pulse">{loadingMsg}</p>
                </div>
              )}

              {error && !loading && (
                <div className="border border-destructive/50 bg-destructive/10 p-4">
                  <p className="font-mono text-sm text-destructive">{error}</p>
                  <Button variant="ghost" size="sm" onClick={handleOptimize} className="mt-2 font-mono text-xs">
                    Retry
                  </Button>
                </div>
              )}

              {result && !loading && (
                <div className="space-y-4">
                  <CodeInput
                    code={code}
                    focusArea={focusArea}
                    loading={loading}
                    compact
                    onCodeChange={setCode}
                    onFocusAreaChange={setFocusArea}
                    onSubmit={handleOptimize}
                  />

                  <MetricsRow metrics={result.metrics} />

                  <CodeComparison
                    originalCode={result.original_code ?? ''}
                    optimizedCode={result.optimized_code ?? ''}
                  />

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <ChangeExplanations changes={Array.isArray(result.changes) ? result.changes : []} />
                    <BestPractices practices={Array.isArray(result.best_practices) ? result.best_practices : []} />
                  </div>
                </div>
              )}

              <div className="border border-border bg-card p-3 mt-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-2 h-2 ${activeAgentId ? 'bg-[hsl(80,76%,53%)] animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="font-mono text-xs text-muted-foreground">Agent Status</span>
                </div>
                <div className="flex items-center gap-2">
                  <VscCode className="w-3 h-3 text-muted-foreground" />
                  <span className="font-mono text-[11px] text-foreground">React Optimizer Agent</span>
                  <span className="font-mono text-[10px] text-muted-foreground ml-auto">
                    {activeAgentId ? 'Processing...' : 'Ready'}
                  </span>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
