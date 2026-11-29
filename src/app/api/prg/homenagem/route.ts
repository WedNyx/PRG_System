import { ator, ok, q, rest, rota } from '@/lib/nuvem/servidor'

export const dynamic = 'force-dynamic'

/**
 * Homenagem a Leste (v0.37.7): só o perfil do Leste (@lestedraco) vê o botão e o texto.
 * O texto mora aqui no servidor (não vai no código do navegador) e só é enviado para o perfil dele.
 */
const LESTE = 'lestedraco'
const TEXTO = [
  'O Leste testou a plataforma, achou problemas e trouxe ideias: chamar jogadores pelo @, desvincular o próprio personagem da campanha e este balão de feedback vieram dele.',
  'Ele também se ofereceu para ajudar no código. Por isso o código-fonte da plataforma fica no GitHub, sempre atualizado, para ele olhar e abrir no VS Code quando quiser.',
]

export const GET = rota(async req => {
  const eu = await ator(req)
  const [p] = await rest<{ usuario: string | null }[]>(`prg_public_adventurers?select=usuario&id=eq.${q(eu)}&limit=1`)
  return p?.usuario === LESTE ? ok({ leste: true, texto: TEXTO }) : ok({ leste: false })
})
