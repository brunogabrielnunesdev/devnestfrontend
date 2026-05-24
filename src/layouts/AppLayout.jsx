import { useContext } from 'react'
import {
  BookOpen,
  ChevronRight,
  FolderKanban,
  GraduationCap,
  Home,
  Library,
  LogOut,
  MessageSquareMore,
  Shield,
  User,
  Users,
} from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { AuthContext } from '../auth/auth-context'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { cn } from '../lib/cn'

function getRoleLabel(role) {
  if (role === 'STUDENT') return 'Aluno'
  if (role === 'TEACHER') return 'Professor'
  if (role === 'ADMIN') return 'Administrador'
  return 'Usuário'
}

function getNavItems({ isStudent, isTeacher, isAdmin }) {
  const items = [{ to: '/', label: 'Home', icon: Home }]

  if (isStudent) {
    items.push({ to: '/catalog', label: 'Catálogo', icon: Library })
    items.push({ to: '/my-courses', label: 'Meus cursos', icon: GraduationCap })
    items.push({ to: '/projects', label: 'Projetos', icon: FolderKanban })
  }

  if (isTeacher) {
    items.push({ to: '/courses', label: 'Gerenciar cursos', icon: BookOpen })
    items.push({ to: '/catalog', label: 'Catálogo', icon: Library })
  }

  if (isAdmin) {
    items.push({ to: '/admin', label: 'Administração', icon: Shield })
    items.push({ to: '/admin/users', label: 'Usuários', icon: Users })
    items.push({ to: '/admin/courses', label: 'Cursos', icon: BookOpen })
    items.push({ to: '/admin/comments', label: 'Comentários', icon: MessageSquareMore })
  }

  items.push({ to: '/profile', label: 'Perfil', icon: User })

  return items
}

export function AppLayout() {
  const { profile, role, isStudent, isTeacher, isAdmin, logout, profileLoading } = useContext(AuthContext)

  if (profileLoading && !profile) {
    return (
      <div className="page">
        <div className="panel">Carregando...</div>
      </div>
    )
  }

  const navItems = getNavItems({ isStudent, isTeacher, isAdmin })
  const displayName = profile?.displayName || profile?.fullName || profile?.email || 'Usuário'
  const roleLabel = getRoleLabel(role)

  return (
    <div className="min-h-screen bg-[var(--bg-0)]">
      <div className="mx-auto grid min-h-screen max-w-[1480px] grid-cols-1 gap-0 lg:grid-cols-[310px_minmax(0,1fr)]">
        <aside className="border-b border-[var(--border-soft)] bg-[linear-gradient(180deg,rgba(3,7,18,0.96),rgba(0,0,0,0.9))] px-4 py-4 backdrop-blur-2xl lg:border-b-0 lg:border-r lg:px-6 lg:py-7">
          <div className="mb-6 flex items-center justify-between gap-3 lg:mb-8 lg:block">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.34em] text-[var(--text-muted)]">DevNest</p>
              <h1 className="text-2xl font-semibold tracking-[-0.05em] text-[var(--text-strong)]">Workspace</h1>
              <p className="max-w-[22ch] text-sm leading-6 text-[var(--text-soft)]">
                Navegação central para conectar estudo, gestão e administração.
              </p>
            </div>
            <Badge tone="blue">{roleLabel}</Badge>
          </div>

          <nav className="grid gap-2.5">
            {navItems.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={`${item.to}-${item.label}`}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 rounded-[18px] border px-4 py-3.5 text-sm transition-all duration-[var(--motion-base)]',
                      isActive
                        ? 'border-[rgba(96,165,250,0.28)] bg-[linear-gradient(180deg,rgba(59,130,246,0.18),rgba(59,130,246,0.08))] text-[var(--text-strong)] shadow-[var(--shadow-panel)]'
                        : 'border-transparent text-[var(--text-soft)] hover:border-[rgba(96,165,250,0.12)] hover:bg-[rgba(255,255,255,0.04)] hover:text-[var(--text-strong)]',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={cn(
                          'rounded-[14px] border p-2 transition-all duration-[var(--motion-base)]',
                          isActive
                            ? 'border-[rgba(96,165,250,0.24)] bg-[rgba(59,130,246,0.16)] text-[var(--color-brand-200)]'
                            : 'border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] text-[var(--text-soft)] group-hover:text-[var(--color-brand-200)]',
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="flex-1">{item.label}</span>
                      <ChevronRight
                        className={cn(
                          'h-4 w-4 transition-all duration-[var(--motion-base)]',
                          isActive ? 'text-[var(--color-brand-300)]' : 'text-[var(--text-muted)] group-hover:translate-x-0.5',
                        )}
                      />
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>

          <Card variant="glass" className="mt-7 hidden border-[rgba(255,255,255,0.08)] lg:block">
            <CardHeader>
              <CardTitle className="text-base">Sessão ativa</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-6 text-[var(--text-soft)]">
                Seu workspace está organizado por perfil para manter os fluxos conectados e claros.
              </p>
              <Button variant="outline" tone="white" onClick={() => logout()}>
                <LogOut className="h-4 w-4" />
                Sair
              </Button>
            </CardContent>
          </Card>
        </aside>

        <main className="min-w-0">
          <header className="sticky top-0 z-20 border-b border-[var(--border-soft)] bg-[rgba(0,0,0,0.74)] px-4 py-4 backdrop-blur-2xl lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">DevNest</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-[var(--text-strong)]">
                  {displayName}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-soft)]">
                  {roleLabel} conectado ao workspace principal do DevNest.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <NavLink to="/profile">
                  <Button variant="outline" tone="white">Perfil</Button>
                </NavLink>
                <Button variant="outline" tone="white" type="button" onClick={() => logout()}>
                  Sair
                </Button>
              </div>
            </div>
          </header>

          <div className="px-0 lg:px-2">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
