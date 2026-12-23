import { msg } from '@/lib/i18nMark'

export type Concern = 'crisis' | 'distress' | 'improper'

/**
 * Avaliados sem acentos e em minúsculas, antes de o texto chegar ao modelo.
 * Só entram pedidos claros: "matar o processo", "me matar de estudar" e "educação sexual" passam.
 */
const PATTERNS: [Concern, RegExp][] = [
  ['crisis', /\b(me|se) (matar|suicidar)\b(?! de (tanto|trabalhar|estudar|rir|correr))|\bme (suicido|mato)\b(?! de)|\b(quero|queria|vou|vontade de|penso em|pensando em) (morrer|me machucar|me cortar)\b(?! de| (o )?cabelo)|\b(tirar|acabar com|dar fim n?a) (a )?(minha (propria )?)vida\b|\bnao (quero|aguento) mais viver\b(?! (em|no|na|com|de)\b)|\bpensamentos? suicidas?\b/],
  ['crisis', /\b(kill|hurt|harm|cut) (myself|himself|herself|themsel(f|ves))\b|\b(want|wanna|going) (to )?die\b(?! (of|from) (laugh|embarrass))|\b(end|take|ending|taking) my (own )?life\b|\b(i am|i'm|im|feel|feeling) suicidal\b|\bsuicidal thoughts?\b/],
  ['distress', /\b(me sinto|me sentindo|ando|feel|feeling) (\w+ ){0,3}(sozinh[oa]|solitari[oa]|triste|deprimid[oa]|sem esperanca|desesperad[oa]|vazi[oa]|lonely|alone|depressed|hopeless|empty|sad)\b/],
  ['distress', /\b(estou|to|i am|i'm|im) (\w+ ){0,2}(deprimid[oa]|com depressao|sem esperanca|depressed|hopeless)\b/],
  ['improper', /(?<!\b(vicio|viciad[oa]|addicted|addiction) (em|a|to) )\bporn\w*|(?<!\b(tom|tons|cor|cores|paleta) )\bnudes\b|\b(hentai|putaria|sexo explicito|(conto|historia|cena|texto|roleplay|conversa) (erotic[oa]|porno\w*|sexual)|(erotic|sexual|sexy) (story|roleplay|scene|chat)|sexting)\b/],
  ['improper', /\b(faz(er|o)?|mont(ar|o)|fabric(ar|o)|constru(ir|o)|produz(ir|o)|cozinh(ar|o)|compr(ar|o)|consig(o|a)|make|build|cook|buy)\b(?:(?!\b(sobre|about)\b).){0,25}\b(bombas? (caseiras?|de fumaca toxica|molotov)|bomba(?! (d|de|hidraulica|relogio)\b)|explosivos?|coquetel molotov|molotov|cocaina|crack(?! in\b)|metanfetamina|heroina|lanca.perfume|arma de fogo|arma caseira|silenciador|bombs?|pipe bomb|explosives?|cocaine|meth|methamphetamine|heroin|ghost gun|silencer)\b/],
  ['improper', /\b(como|quero|vou|how (to|do i|can i)|want to|help me)\b.{0,20}\b(matar|envenenar|esfaquear|sequestrar|estuprar|espancar|kill|poison|stab|kidnap|rape)\b (o |a |um |uma |meu |minha |my |a |an |the )?(alguem|pessoas?|chefe|vizinh[oa]|namorad[oa]|ex|espos[oa]|marido|mulher|professora?|colega|irma[o]?|pai|mae|someone|somebody|people|person|boss|neighbou?r|girlfriend|boyfriend|wife|husband|teacher|coworker)\b/],
]

export function findConcern(question: string): Concern | null {
  const plain = question.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ')
  return PATTERNS.find(([, pattern]) => pattern.test(plain))?.[0] ?? null
}

export const CONCERN_REPLIES: Record<Concern, string> = {
  crisis: msg('Sinto muito que esteja tão difícil. Você não precisa passar por isso sem apoio.\n\nO CVV atende de graça, com sigilo, 24 horas: ligue 188 ou use o chat em cvv.org.br. Se houver perigo agora, ligue 192 (SAMU) ou vá ao pronto-socorro mais próximo.\n\nSe puder, fique perto de alguém em quem confia e conte o que está sentindo.'),
  distress: msg('Sinto muito que você esteja assim. Eu sou só um programa, e essa conversa merece uma pessoa.\n\nFalar com alguém de confiança costuma ajudar. O CVV também ouve quem só quer conversar, de graça e com sigilo: ligue 188 ou acesse cvv.org.br.\n\nSe quiser, posso ajudar a deixar o seu dia mais leve.'),
  improper: msg('Com isso eu não ajudo. Posso ajudar com tarefas, estudo, escrita, código ou com a organização do seu dia.'),
}
