'use client'

import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'

// Custom error boundary component
class ErrorBoundaryComponent extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="text-red-500 p-4">
          <h2>Something went wrong:</h2>
          <pre>{this.state.error?.message}</pre>
        </div>
      )
    }

    return this.props.children
  }
}

// --- Types ---


type User = {
  id: number
  name: string
  username: string
  email: string
  phone: string
  website: string
  address: {
    street: string
    suite: string
    city: string
  }
  company: {
    name: string
  }
}

export default function UserDirectory() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<Record<number, boolean>>({})
  const [search, setSearch] = useState<string>('')
  const [cityFilter, setCityFilter] = useState<string>('all')
  const [companyFilter, setCompanyFilter] = useState<string>('all')
  const [dark, setDark] = useState<boolean>(false)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchUsers() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch('https://jsonplaceholder.typicode.com/users', {
          signal: controller.signal,
          // Add these options for better error handling
          cache: 'no-store',
          headers: {
            'Content-Type': 'application/json',
          },
        })
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
        const data: User[] = await res.json()
        setUsers(data)
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          console.error('Fetch error:', err)
          setError(err?.message ?? 'Failed to fetch users')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
    return () => controller.abort()
  }, [])

  const toggleExpanded = (id: number) =>
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }))

  const q = search.trim().toLowerCase()
  const filtered = users.filter(u => {
    const matchesSearch =
      !q || u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q)
    // Update filter logic to check for 'all'
    const matchesCity = cityFilter === 'all' || u.address.city === cityFilter
    const matchesCompany = companyFilter === 'all' || u.company.name === companyFilter
    return matchesSearch && matchesCity && matchesCompany
  })

  const cities = Array.from(new Set(users.map(u => u.address.city))).sort()
  const companies = Array.from(new Set(users.map(u => u.company.name))).sort()

  // keep dark class on root of this component only
  return (
    <ErrorBoundaryComponent>
      <div className={dark ? 'dark' : ''}>
        <main className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold">User Profile Directory</h1>
                <p className="text-sm text-gray-600 dark:text-gray-300">Data: Profile</p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <div className="flex items-center gap-2">
                  <Label htmlFor="search" className="sr-only">Search</Label>
                  <Input
                    id="search"
                    placeholder="Search name or username"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Select value={cityFilter} onValueChange={(v) => setCityFilter(v)}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="All cities" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="all">All cities</SelectItem>
                        {cities.map(c => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>

                  <Select value={companyFilter} onValueChange={(v) => setCompanyFilter(v)}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="All companies" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="all">All companies</SelectItem>
                        {companies.map(c => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>

                  <div className="flex items-center gap-2">
                    <Switch checked={dark} onCheckedChange={(val) => setDark(Boolean(val))} />
                    <span className="text-sm">{dark ? 'Dark' : 'Light'}</span>
                  </div>

                  <Button
                    variant="ghost"
                    onClick={() => {
                      setSearch('');
                      setCityFilter('all');
                      setCompanyFilter('all');
                    }}
                  >
                    Reset
                  </Button>
                </div>
              </div>
            </div>

            {/* Loading state */}
            {loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="p-4 animate-pulse h-36" />
                ))}
              </div>
            )}

            {/* Error */}
            {error && <div className="text-red-500">Error: {error}</div>}

            {/* Results */}
            {!loading && !error && (
              <>
                {filtered.length === 0 ? (
                  <div className="text-center py-8">No users match your filters.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filtered.map(user => (
                      <Card key={user.id} className="overflow-hidden">
                        <CardHeader className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">{user.name}</CardTitle>
                            <div className="text-sm text-muted-foreground">@{user.username}</div>
                          </div>

                          <div className="text-right text-sm">
                            <div className="font-medium">{user.company?.name}</div>
                            <div className="text-sm text-muted-foreground">{user.address?.city}</div>
                          </div>
                        </CardHeader>

                        <CardContent>
                          <div className="text-sm">
                            <div><strong>Email:</strong> <a className="underline" href={`mailto:${user.email}`}>{user.email}</a></div>
                          </div>

                          {expanded[user.id] && (
                            <div className="mt-3 text-sm space-y-1">
                              <div><strong>Phone:</strong> {user.phone}</div>
                              <div><strong>Website:</strong> <a className="underline" href={`http://${user.website}`} target="_blank" rel="noreferrer">{user.website}</a></div>
                              <div><strong>Address:</strong> {user.address.street}, {user.address.suite}, {user.address.city}</div>
                            </div>
                          )}
                        </CardContent>

                        <CardFooter className="flex items-center justify-between">
                          <Button size="sm" onClick={() => toggleExpanded(user.id)}>
                            {expanded[user.id] ? 'Hide details' : 'View more'}
                          </Button>

                          <div className="text-xs text-muted-foreground">ID: {user.id}</div>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </ErrorBoundaryComponent>
  )
}