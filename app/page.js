'use client'

import { useEffect, useMemo, useState } from 'react'
import { getSupabaseClient } from '@/lib/supabaseClient'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { toast, Toaster } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  KeyRound,
  Search,
  Plus,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  LogOut,
  ShieldCheck,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react'

const supabase = typeof window !== 'undefined' ? getSupabaseClient() : null

function AuthScreen({ onAuthed }) {
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email || !password) {
      toast.error('Email and password are required')
      return
    }
    setLoading(true)
    try {
      if (mode === 'signup') {
        // Use server endpoint which auto-confirms the email (service role)
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        })
        const json = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(json.error || 'Sign up failed')
        const { error: siErr } = await supabase.auth.signInWithPassword({ email, password })
        if (siErr) throw siErr
        toast.success('Account created. Welcome!')
        onAuthed()
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        toast.success('Welcome back!')
        onAuthed()
      }
    } catch (err) {
      toast.error(err.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center mb-6 gap-2">
          <div className="bg-indigo-500/20 p-3 rounded-2xl border border-indigo-400/30">
            <ShieldCheck className="h-7 w-7 text-indigo-300" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">VaultKeys</h1>
        </div>
        <p className="text-center text-slate-400 mb-6">Securely store your API keys & secrets</p>

        <Card className="border-slate-800 bg-slate-900/80 backdrop-blur shadow-2xl">
          <CardHeader>
            <Tabs value={mode} onValueChange={setMode} className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-slate-800">
                <TabsTrigger value="signin">Sign in</TabsTrigger>
                <TabsTrigger value="signup">Sign up</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-300">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                    autoComplete="email"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-300">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {mode === 'signup' ? 'Create account' : 'Sign in'}
              </Button>
              <p className="text-xs text-slate-500 text-center">
                Your data is protected by Supabase Row-Level Security. Only you can see your keys.
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}

function SecretRow({ secret, onDelete }) {
  const [show, setShow] = useState(false)
  const [copied, setCopied] = useState(false)

  async function copyValue() {
    try {
      await navigator.clipboard.writeText(secret.value)
      setCopied(true)
      toast.success(`Copied "${secret.name}" to clipboard`)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error('Failed to copy')
    }
  }

  return (
    <div className="group flex items-center gap-3 p-4 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 transition-colors">
      <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center">
        <KeyRound className="h-5 w-5 text-indigo-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-white truncate">{secret.name}</h3>
          <Badge variant="secondary" className="bg-slate-800 text-slate-400 text-[10px] uppercase tracking-wider">
            {new Date(secret.created_at).toLocaleDateString()}
          </Badge>
        </div>
        <div className="font-mono text-sm text-slate-400 mt-1 truncate select-all">
          {show ? secret.value : '•'.repeat(Math.min(secret.value.length, 24))}
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
        <Button
          size="icon"
          variant="ghost"
          onClick={() => setShow((s) => !s)}
          className="h-9 w-9 text-slate-400 hover:text-white hover:bg-slate-800"
          title={show ? 'Hide' : 'Show'}
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={copyValue}
          className="h-9 w-9 text-slate-400 hover:text-white hover:bg-slate-800"
          title="Copy value"
        >
          <Copy className={`h-4 w-4 ${copied ? 'text-emerald-400' : ''}`} />
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="h-9 w-9 text-slate-400 hover:text-red-400 hover:bg-red-500/10"
              title="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="bg-slate-900 border-slate-800 text-white">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete "{secret.name}"?</AlertDialogTitle>
              <AlertDialogDescription className="text-slate-400">
                This action cannot be undone. The secret will be permanently removed from your vault.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="bg-slate-800 border-slate-700 text-white hover:bg-slate-700">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => onDelete(secret.id)}
                className="bg-red-600 hover:bg-red-500 text-white"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}

function Vault({ user, onSignOut }) {
  const [secrets, setSecrets] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [value, setValue] = useState('')
  const [setupNeeded, setSetupNeeded] = useState(false)

  async function loadSecrets() {
    setLoading(true)
    const { data, error } = await supabase
      .from('secrets')
      .select('*')
      .order('created_at', { ascending: false })
    setLoading(false)
    if (error) {
      // Likely table missing / RLS issue
      if (/relation .* does not exist/i.test(error.message) || error.code === '42P01') {
        setSetupNeeded(true)
      } else {
        toast.error(error.message)
      }
      return
    }
    setSecrets(data || [])
  }

  useEffect(() => {
    loadSecrets()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return secrets
    return secrets.filter((s) => s.name.toLowerCase().includes(q))
  }, [secrets, query])

  async function addSecret(e) {
    e.preventDefault()
    if (!name.trim() || !value.trim()) {
      toast.error('Both name and value are required')
      return
    }
    setAdding(true)
    const { data, error } = await supabase
      .from('secrets')
      .insert({ user_id: user.id, name: name.trim(), value: value.trim() })
      .select()
    setAdding(false)
    if (error) {
      if (/relation .* does not exist/i.test(error.message) || error.code === '42P01') {
        setSetupNeeded(true)
      } else {
        toast.error(error.message)
      }
      return
    }
    setSecrets((prev) => [...(data || []), ...prev])
    setName('')
    setValue('')
    toast.success('Secret added')
  }

  async function deleteSecret(id) {
    const prev = secrets
    setSecrets((s) => s.filter((x) => x.id !== id))
    const { error } = await supabase.from('secrets').delete().eq('id', id)
    if (error) {
      setSecrets(prev)
      toast.error(error.message)
    } else {
      toast.success('Secret deleted')
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
    onSignOut()
  }

  if (setupNeeded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-4 md:p-8">
        <div className="max-w-3xl mx-auto">
          <Card className="bg-slate-900/80 border-slate-800 text-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-300">
                <Lock className="h-5 w-5" /> One-time setup required
              </CardTitle>
              <CardDescription className="text-slate-400">
                The <code className="text-indigo-300">secrets</code> table does not exist yet in your Supabase project. Run the SQL below in the Supabase SQL Editor (Project → SQL Editor → New Query), then refresh this page.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-slate-950 border border-slate-800 rounded-lg p-4 text-xs overflow-auto text-slate-300 max-h-96">
{`create table if not exists public.secrets (
  id uuid not null default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  value text not null,
  created_at timestamptz not null default now()
);
create index if not exists secrets_user_id_idx on public.secrets(user_id);
alter table public.secrets enable row level security;
grant select, insert, update, delete on public.secrets to authenticated;

create policy "secrets_select_own" on public.secrets for select to authenticated
  using (auth.uid() is not null and auth.uid() = user_id);
create policy "secrets_insert_own" on public.secrets for insert to authenticated
  with check (auth.uid() is not null and auth.uid() = user_id);
create policy "secrets_update_own" on public.secrets for update to authenticated
  using (auth.uid() is not null and auth.uid() = user_id)
  with check (auth.uid() is not null and auth.uid() = user_id);
create policy "secrets_delete_own" on public.secrets for delete to authenticated
  using (auth.uid() is not null and auth.uid() = user_id);`}
              </pre>
              <div className="flex gap-2 mt-4">
                <Button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `create table if not exists public.secrets (\n  id uuid not null default gen_random_uuid() primary key,\n  user_id uuid not null references auth.users(id) on delete cascade,\n  name text not null,\n  value text not null,\n  created_at timestamptz not null default now()\n);\ncreate index if not exists secrets_user_id_idx on public.secrets(user_id);\nalter table public.secrets enable row level security;\ngrant select, insert, update, delete on public.secrets to authenticated;\n\ncreate policy "secrets_select_own" on public.secrets for select to authenticated\n  using (auth.uid() is not null and auth.uid() = user_id);\ncreate policy "secrets_insert_own" on public.secrets for insert to authenticated\n  with check (auth.uid() is not null and auth.uid() = user_id);\ncreate policy "secrets_update_own" on public.secrets for update to authenticated\n  using (auth.uid() is not null and auth.uid() = user_id)\n  with check (auth.uid() is not null and auth.uid() = user_id);\ncreate policy "secrets_delete_own" on public.secrets for delete to authenticated\n  using (auth.uid() is not null and auth.uid() = user_id);`
                    )
                    toast.success('SQL copied to clipboard')
                  }}
                  className="bg-indigo-600 hover:bg-indigo-500"
                >
                  <Copy className="h-4 w-4 mr-2" /> Copy SQL
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSetupNeeded(false)
                    loadSecrets()
                  }}
                  className="border-slate-700 bg-slate-800 text-white hover:bg-slate-700"
                >
                  I've run it — Refresh
                </Button>
                <Button variant="ghost" onClick={handleSignOut} className="text-slate-400 hover:text-white">
                  <LogOut className="h-4 w-4 mr-2" /> Sign out
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-500/20 p-2 rounded-lg border border-indigo-400/30">
              <ShieldCheck className="h-5 w-5 text-indigo-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">VaultKeys</h1>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={handleSignOut}
            className="text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4 mr-2" /> Sign out
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-6">
        {/* Add new */}
        <Card className="bg-slate-900/80 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Plus className="h-5 w-5 text-indigo-400" /> Add a new secret
            </CardTitle>
            <CardDescription className="text-slate-400">
              Give it a memorable name and paste the value.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={addSecret} className="grid grid-cols-1 md:grid-cols-[1fr,2fr,auto] gap-3">
              <Input
                placeholder="e.g. OPENAI_API_KEY"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 font-mono"
              />
              <Input
                placeholder="paste your secret value here"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 font-mono"
                type="password"
              />
              <Button
                type="submit"
                disabled={adding}
                className="bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Plus className="h-4 w-4 mr-1" /> Add</>}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Search + list */}
        <Card className="bg-slate-900/80 border-slate-800">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <CardTitle className="text-white">Your vault</CardTitle>
                <CardDescription className="text-slate-400">
                  {secrets.length} {secrets.length === 1 ? 'secret' : 'secrets'} stored
                </CardDescription>
              </div>
              <div className="relative md:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <Input
                  placeholder="Search by name…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-9 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12 text-slate-500">
                <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading…
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-12">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 mb-3">
                  <KeyRound className="h-7 w-7 text-slate-500" />
                </div>
                <p className="text-slate-400">
                  {secrets.length === 0
                    ? 'No secrets yet. Add your first one above.'
                    : `No secrets match "${query}".`}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {filtered.map((s) => (
                  <SecretRow key={s.id} secret={s} onDelete={deleteSecret} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

function App() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  async function refreshUser() {
    const { data } = await supabase.auth.getUser()
    setUser(data?.user || null)
    setChecking(false)
  }

  useEffect(() => {
    refreshUser()
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null)
    })
    return () => sub?.subscription?.unsubscribe?.()
  }, [])

  return (
    <>
      <Toaster theme="dark" position="top-right" richColors />
      {checking ? (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading…
        </div>
      ) : user ? (
        <Vault user={user} onSignOut={() => setUser(null)} />
      ) : (
        <AuthScreen onAuthed={refreshUser} />
      )}
    </>
  )
}

export default App
