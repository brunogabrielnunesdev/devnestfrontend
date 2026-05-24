import { Link } from 'react-router-dom'
import { PageContainer } from '../components/app/PageContainer'
import { SectionCard } from '../components/app/SectionCard'

export function NotFoundPage() {
  return (
    <PageContainer className="max-w-[720px]">
      <SectionCard
        title="Página não encontrada"
        description="O endereço acessado não existe ou não está disponível."
        actions={
          <Link className="button secondary" to="/">
            Voltar para a home
          </Link>
        }
      >
        <p>Confira a URL ou retorne para a página inicial.</p>
      </SectionCard>
    </PageContainer>
  )
}
