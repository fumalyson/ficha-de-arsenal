/* ============================================================
   DADOS INICIAIS & CATÁLOGO — FICHA DE ARSENAL (Deus da Guerra)
   ============================================================ */

const DEFAULT_ESSENTIAL = [
  {
    key: 'armadura',
    name: 'Armadura do Arsenal',
    note: 'Armadura lendária de adamante e encantamentos. Toque para anotar regras do livro.'
  },
  {
    key: 'martelo',
    name: 'Martelo dos Trovões',
    note: 'Arma icônica de Mestre Arsenal. Toque para anotar bônus ou custo em PM.'
  },
  {
    key: 'algibeira',
    name: 'Algibeira Infinita',
    note: 'Guarda itens extras fora de combate. Toque para anotar regras de troca.'
  }
];

/*
  Catálogo base inspirado no arsenal clássico de Mestre Arsenal (Tormenta / Deus da Guerra).
  Você pode editar qualquer item ou adicionar os itens exatos do seu livro em "+ Novo Item".
  location: 'equipped' | 'algibeira' | 'covil' | 'locked'
  origin:   'inicial'  | 'adquirido'
*/
const DEFAULT_ITEMS = [
  // --- Itens iniciais disponíveis no Covil / Início ---
  {
    id: 'item-pocao-cura',
    name: 'Poção de Cura',
    location: 'algibeira',
    origin: 'inicial',
    pmCost: 0,
    uses: 2,
    bonusForca: 0,
    bonusHabilidade: 0,
    effect: 'Consumível. Restaura Pontos de Vida (ajuste os usos conforme o livro).'
  },
  {
    id: 'item-pocao-mana',
    name: 'Poção de Mana',
    location: 'algibeira',
    origin: 'inicial',
    pmCost: 0,
    uses: 2,
    bonusForca: 0,
    bonusHabilidade: 0,
    effect: 'Consumível. Restaura Pontos de Mana.'
  },
  {
    id: 'item-anel-protecao',
    name: 'Anel de Proteção',
    location: 'covil',
    origin: 'inicial',
    pmCost: 0,
    uses: null,
    bonusForca: 0,
    bonusHabilidade: 0,
    effect: 'Item inicial do Covil. Reduz dano recebido ou concede defesa extra.'
  },
  {
    id: 'item-botas-velocidade',
    name: 'Botas da Velocidade',
    location: 'covil',
    origin: 'inicial',
    pmCost: 0,
    uses: null,
    bonusForca: 0,
    bonusHabilidade: 1,
    effect: 'Item inicial do Covil. Agilidade e bônus em testes de Habilidade.'
  },
  {
    id: 'item-manoplas-ogro',
    name: 'Manoplas da Força do Ogro',
    location: 'covil',
    origin: 'inicial',
    pmCost: 0,
    uses: null,
    bonusForca: 1,
    bonusHabilidade: 0,
    effect: 'Item inicial do Covil. Aumenta o poder físico em combate.'
  },
  {
    id: 'item-manto-resistencia',
    name: 'Manto da Resistência',
    location: 'covil',
    origin: 'inicial',
    pmCost: 0,
    uses: null,
    bonusForca: 0,
    bonusHabilidade: 0,
    effect: 'Item inicial do Covil. Proteção contra magias e efeitos adversos.'
  },
  {
    id: 'item-amuleto-saude',
    name: 'Amuleto da Saúde',
    location: 'covil',
    origin: 'inicial',
    pmCost: 0,
    uses: null,
    bonusForca: 0,
    bonusHabilidade: 0,
    effect: 'Item inicial do Covil. Resistência a venenos, doenças ou PV extra.'
  },
  {
    id: 'item-espada-chamas',
    name: 'Espada Flamejante',
    location: 'covil',
    origin: 'inicial',
    pmCost: 1,
    uses: null,
    bonusForca: 0,
    bonusHabilidade: 0,
    effect: 'Item inicial do Covil. Arma alternativa com dano elemental.'
  },
  {
    id: 'item-arco-energia',
    name: 'Arco de Energia',
    location: 'covil',
    origin: 'inicial',
    pmCost: 0,
    uses: null,
    bonusForca: 0,
    bonusHabilidade: 0,
    effect: 'Item inicial do Covil. Ataques à distância contra inimigos voadores.'
  },
  {
    id: 'item-escudo-espelhado',
    name: 'Escudo Espelhado',
    location: 'covil',
    origin: 'inicial',
    pmCost: 0,
    uses: null,
    bonusForca: 0,
    bonusHabilidade: 0,
    effect: 'Item inicial do Covil. Reflete ou bloqueia ataques mágicos.'
  },

  // --- Itens Bloqueados (Só podem ser usados após adquirir na jornada) ---
  {
    id: 'item-holy-avenger',
    name: 'Holy Avenger',
    location: 'locked',
    origin: 'adquirido',
    pmCost: 0,
    uses: null,
    bonusForca: 2,
    bonusHabilidade: 1,
    effect: 'Relíquia lendária. Desbloqueie somente quando adquirir durante a aventura.'
  },
  {
    id: 'item-kishinauros',
    name: 'Kishinauros (Colosso)',
    location: 'locked',
    origin: 'adquirido',
    pmCost: 0,
    uses: null,
    bonusForca: 0,
    bonusHabilidade: 0,
    effect: 'O lendário construto gigante de Arsenal. Desbloqueie se obtiver no livro.'
  },
  {
    id: 'item-cajado-poder',
    name: 'Cajado do Poder',
    location: 'locked',
    origin: 'adquirido',
    pmCost: 2,
    uses: null,
    bonusForca: 0,
    bonusHabilidade: 0,
    effect: 'Artefato arcano. Desbloqueie quando encontrar nos Reinos dos Deuses.'
  },
  {
    id: 'item-anel-desejos',
    name: 'Anel dos Desejos',
    location: 'locked',
    origin: 'adquirido',
    pmCost: 0,
    uses: 1,
    bonusForca: 0,
    bonusHabilidade: 0,
    effect: 'Uso único poderoso. Desbloqueie somente após adquirir no livro.'
  },
  {
    id: 'item-reliquia-divina',
    name: 'Relíquia de Keenn',
    location: 'locked',
    origin: 'adquirido',
    pmCost: 0,
    uses: null,
    bonusForca: 0,
    bonusHabilidade: 0,
    effect: 'Espaço reservado para relíquias divinas obtidas em jornadas anteriores.'
  }
];

function createDefaultState() {
  return {
    version: 1,
    theme: 'parchment',
    pvMax: 40,
    pvCurrent: 40,
    pmMax: 20,
    pmCurrent: 20,
    forca: 10,
    habilidade: 10,
    refNumber: 1,
    refHistory: [1],
    notes: '',
    enemyName: '',
    enemyHp: 20,
    essential: JSON.parse(JSON.stringify(DEFAULT_ESSENTIAL)),
    items: JSON.parse(JSON.stringify(DEFAULT_ITEMS)),
    bonuses: []
  };
}
