import { useContext, useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { PageContainer } from '../components/app/PageContainer'
import { PageHeader } from '../components/app/PageHeader'
import { SectionCard } from '../components/app/SectionCard'
import { ErrorMessage } from '../components/app/ErrorMessage'
import { SuccessMessage } from '../components/app/SuccessMessage'
import { Card, CardContent } from '../components/ui/Card'
import { AuthContext } from '../auth/auth-context'
import { getStoredDataConsent, setStoredDataConsent } from '../utils/dataConsent'

const storySteps = [
  {
    step: '01',
    title: 'Tudo começa com uma trilha clara',
    description:
      'O DevNest nasceu para reduzir a sensação de aprendizado fragmentado. Em vez de conteúdos soltos, a plataforma organiza o estudo em cursos, módulos, aulas e objetivos visíveis.',
  },
  {
    step: '02',
    title: 'O aluno não só assiste, ele avança',
    description:
      'Ao entrar em um curso, o estudante acompanha progresso, responde quizzes, interage nos comentários e transforma cada aula em uma etapa concreta da própria evolução.',
  },
  {
    step: '03',
    title: 'O professor publica experiência, não só conteúdo',
    description:
      'Quem ensina consegue estruturar cursos completos, organizar módulos, montar aulas, preparar quizzes e acompanhar uma jornada de aprendizado mais consistente.',
  },
]

const highlights = [
  {
    title: 'Para alunos',
    description:
      'Descubra cursos publicados, matricule-se, navegue pelas aulas, marque progresso e participe do aprendizado com quizzes e comentários.',
  },
  {
    title: 'Para professores',
    description:
      'Crie cursos, estruture módulos, monte aulas e publique experiências educacionais com mais controle sobre a jornada de ensino.',
  },
  {
    title: 'Como a plataforma se adapta',
    description:
      'Depois do login, o DevNest libera os fluxos de acordo com o perfil autenticado, mantendo a navegação centralizada para estudo, autoria e gestão.',
  },
]

export function LandingPage() {
  const { isAuthenticated, loading } = useContext(AuthContext)
  const [consent, setConsent] = useState(() => getStoredDataConsent())

  useEffect(() => {
    if (consent) {
      setStoredDataConsent(consent)
    }
  }, [consent])

  if (loading) {
    return (
      <PageContainer>
        <div className="panel">Carregando...</div>
      </PageContainer>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  const isAccepted = consent === 'accepted'
  const isDeclined = consent === 'declined'

  return (
    <PageContainer>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(340px,0.7fr)]">
        <div className="grid gap-5">
          <PageHeader
            title="DevNest"
            description="Aprenda, crie e evolua em uma plataforma educacional para desenvolvedores."
          />

          <SectionCard
            title="Uma história sobre aprender melhor"
            description="O DevNest foi pensado para transformar aprendizado técnico em uma jornada mais clara, progressiva e conectada."
          >
            <div className="space-y-4 text-[15px] leading-7 text-[var(--text-soft)]">
              <p>
                Muitos projetos educacionais começam com ótimos conteúdos, mas se perdem na experiência: materiais espalhados, progresso pouco visível e pouca conexão entre quem ensina e quem aprende.
              </p>
              <p>
                O DevNest surge para organizar essa experiência em um ambiente único. Aqui, estudo e autoria convivem na mesma plataforma, com fluxos preparados para acompanhar a evolução de cada pessoa.
              </p>
            </div>
          </SectionCard>

          <div className="grid gap-4 lg:grid-cols-3">
            {storySteps.map((item) => (
              <Card key={item.step} interactive className="overflow-hidden">
                <CardContent className="space-y-4">
                  <div className="inline-flex rounded-full border border-[rgba(96,165,250,0.26)] bg-[rgba(59,130,246,0.14)] px-3 py-1 text-xs font-semibold tracking-[0.28em] text-[var(--brand-2)]">
                    {item.step}
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold tracking-[-0.03em] text-[var(--text-strong)]">{item.title}</h3>
                    <p className="text-sm leading-7 text-[var(--text-soft)]">{item.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <SectionCard
            title="O que você encontra dentro do DevNest"
            description="Uma plataforma que conecta descoberta, estudo, criação de conteúdo e acompanhamento de progresso."
          >
            <div className="grid gap-4 md:grid-cols-3">
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.02)] px-4 py-4"
                >
                  <h3 className="text-base font-semibold text-[var(--text-strong)]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--text-soft)]">{item.description}</p>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            title="Antes de entrar"
            description="Para o DevNest funcionar como plataforma educacional, alguns dados de conta e uso precisam ser tratados dentro do próprio sistema."
          >
            <div className="space-y-4 text-[15px] leading-7 text-[var(--text-soft)]">
              <p>
                Durante o uso da plataforma, podem ser armazenados dados como nome, e-mail, perfil, cursos acessados, progresso nas aulas, respostas de quiz e comentários publicados.
              </p>
              <p>
                Esses dados são usados para autenticação, funcionamento da experiência educacional, acompanhamento de aprendizado e melhoria contínua do produto.
              </p>
              <p className="text-[var(--text-strong)]">
                Ao continuar, você confirma que leu esse aviso e entende que esses dados são necessários para o funcionamento essencial do DevNest.
              </p>
            </div>
          </SectionCard>
        </div>

        <Card variant="glass" className="xl:sticky xl:top-6 xl:self-start">
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">Etapa final</p>
              <h2 className="text-2xl font-semibold tracking-[-0.04em] text-[var(--text-strong)]">
                Consentimento de uso de dados
              </h2>
              <p className="text-sm leading-7 text-[var(--text-soft)]">
                Para acessar a plataforma, é necessário concordar com o uso dos dados essenciais ao funcionamento do DevNest.
              </p>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-[rgba(96,165,250,0.16)] bg-[linear-gradient(180deg,rgba(59,130,246,0.12),rgba(255,255,255,0.02))] px-4 py-4">
              <p className="text-sm leading-7 text-[var(--text-soft)]">
                Esse aceite é registrado apenas neste navegador para liberar a navegação até o login ou o cadastro. Ele não substitui uma política jurídica completa.
              </p>
            </div>

            <div className="stack">
              <label className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.02)] px-4 py-3 transition duration-200 hover:border-[rgba(96,165,250,0.26)]">
                <input
                  checked={isAccepted}
                  className="mt-1"
                  name="data-consent"
                  type="radio"
                  onChange={() => setConsent('accepted')}
                />
                <span>
                  <strong>Sim, concordo</strong>
                  <br />
                  <span className="text-sm leading-7 text-[var(--text-soft)]">
                    Li o aviso acima e concordo com o uso dos meus dados para o funcionamento da plataforma.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.02)] px-4 py-3 transition duration-200 hover:border-[rgba(96,165,250,0.18)]">
                <input
                  checked={isDeclined}
                  className="mt-1"
                  name="data-consent"
                  type="radio"
                  onChange={() => setConsent('declined')}
                />
                <span>
                  <strong>Não concordo</strong>
                  <br />
                  <span className="text-sm leading-7 text-[var(--text-soft)]">
                    Sem esse aceite, o acesso à plataforma permanece bloqueado.
                  </span>
                </span>
              </label>
            </div>

            {isDeclined ? (
              <ErrorMessage>
                Para acessar a plataforma, é necessário aceitar o uso dos dados essenciais ao funcionamento do DevNest.
              </ErrorMessage>
            ) : null}

            {isAccepted ? (
              <SuccessMessage>
                Consentimento registrado neste navegador. Você já pode entrar ou criar sua conta.
              </SuccessMessage>
            ) : null}

            <div className="button-row">
              <Link
                aria-disabled={!isAccepted}
                className={`button ${isAccepted ? '' : 'pointer-events-none opacity-50'}`}
                to={isAccepted ? '/login' : '/landing'}
                onClick={(event) => {
                  if (!isAccepted) {
                    event.preventDefault()
                  }
                }}
              >
                Entrar
              </Link>
              <Link
                aria-disabled={!isAccepted}
                className={`button secondary ${isAccepted ? '' : 'pointer-events-none opacity-50'}`}
                to={isAccepted ? '/register' : '/landing'}
                onClick={(event) => {
                  if (!isAccepted) {
                    event.preventDefault()
                  }
                }}
              >
                Criar conta
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  )
}
