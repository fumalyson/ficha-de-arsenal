/* ============================================================
   DADOS OFICIAIS DO LIVRO — FICHA DE ARSENAL (Deus da Guerra)
   Apenas nomes e efeitos mecânicos (sem textos de história)
   ============================================================ */

const MAX_EQUIPPED = 4;
const MAX_ALGIBEIRA = 4;

const DEFAULT_ESSENTIAL = [
  {
    key: 'armadura',
    name: 'Armadura do Arsenal',
    effect: 'Incorpora até 4 itens (Iniciais ou Adquiridos), mantendo seus poderes ativos.',
    pmCost: 0
  },
  {
    key: 'martelo',
    name: 'Martelo dos Trovões',
    effect: '+2D na jogada de ataque ao custo de 4 PM.',
    pmCost: 4,
    actionLabel: '⚡ +2D (4 PM)'
  },
  {
    key: 'algibeira',
    name: 'Algibeira Infinita',
    effect: 'Armazena até 4 itens. Habilidades não funcionam enquanto estão na algibeira.',
    pmCost: 0
  }
];

const DIVINE_SPELLS = [
  {
    id: 'spell-sangue-ferro',
    name: 'Sangue de Ferro',
    pmCost: 4,
    oncePerCombat: true,
    effectBase: '1x/combate. Reduz todo o dano recebido em {val} pontos até o fim do combate.',
    baseVal: 3,
    kind: 'buff'
  },
  {
    id: 'spell-forca-divina',
    name: 'Força Divina',
    pmCost: 5,
    oncePerCombat: true,
    effectBase: '1x/combate. Aumenta a Força em +{val} até o fim do combate.',
    baseVal: 2,
    kind: 'buff-forca'
  },
  {
    id: 'spell-cura',
    name: 'Cura',
    pmCost: 6,
    oncePerCombat: false,
    effectBase: 'Recupera {val} PV. Pode também ser usada fora de combate.',
    baseVal: 10,
    kind: 'heal'
  },
  {
    id: 'spell-soco-arsenal',
    name: 'Soco de Arsenal',
    pmCost: 6,
    oncePerCombat: false,
    effectBase: 'Causa 2D+{val} pontos de dano divino no oponente.',
    baseVal: 3,
    kind: 'damage'
  }
];

const TACTIC_ICONS = [
  { icon: '🔨', label: 'Golpes poderosos' },
  { icon: '»', label: 'Ataques velozes' },
  { icon: '🛡️', label: 'Defesa impérvia' },
  { icon: '⚡', label: 'Maior número' },
  { icon: '🏹', label: 'Ataques à distância' },
  { icon: '💥', label: 'Chamas ou explosões' }
];

/*
  ITENS REAIS DO LIVRO DEUS DA GUERRA
  origin:   'inicial' | 'adquirido'
  location: 'equipped' | 'algibeira' | 'covil'
  acquired: boolean (sempre true para iniciais; checkbox para adquiridos)
*/
const DEFAULT_ITEMS = [
  // ==================== 11 ITENS INICIAIS ====================
  {
    id: 'ini-algoz-kally',
    name: 'Algoz de Kally',
    origin: 'inicial',
    acquired: true,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+1 contra Dragões e F+2 contra 🔨 Golpes poderosos.'
  },
  {
    id: 'ini-anel-tempo',
    name: 'Anel do Tempo',
    origin: 'inicial',
    acquired: true,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+2 contra » Ataques velozes.'
  },
  {
    id: 'ini-botas-alward',
    name: 'Botas de Alward',
    origin: 'inicial',
    acquired: true,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 2,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'H+2 e usos especiais.'
  },
  {
    id: 'ini-escudo-impervio',
    name: 'Escudo Impérvio',
    origin: 'inicial',
    acquired: true,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+2 contra 💥 Chamas ou explosões.'
  },
  {
    id: 'ini-medalha-deicida',
    name: 'Medalha do Deicida',
    origin: 'inicial',
    acquired: true,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 6,
    bonusPmMax: 0,
    effect: 'Aumenta PV máximos em +6.'
  },
  {
    id: 'ini-monoculo-verdade',
    name: 'Monóculo da Verdade',
    origin: 'inicial',
    acquired: true,
    location: 'covil',
    pmCost: 2,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 2,
    effect: 'Aumenta PM máximos em +2. +2 em testes de F ou H ao custo de 2 PM.'
  },
  {
    id: 'ini-montante-uivante',
    name: 'Montante Uivante',
    origin: 'inicial',
    acquired: true,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+2 contra 🛡️ Defesa impérvia.'
  },
  {
    id: 'ini-pelego-descanso',
    name: 'Pelego do Descanso',
    origin: 'inicial',
    acquired: true,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    specialAction: 'pelego',
    effect: 'Após cada combate, restaura 2 PV e 2 PM.'
  },
  {
    id: 'ini-simbolo-sagrado',
    name: 'Símbolo Sagrado Primordial',
    origin: 'inicial',
    acquired: true,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 2,
    boostsSpells: true,
    effect: 'Aumenta PM máximos em +2. Melhora todos os efeitos de Magias Divinas em 1 ponto.'
  },
  {
    id: 'ini-turbante-planar',
    name: 'Turbante Planar',
    origin: 'inicial',
    acquired: true,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'Usos especiais.'
  },
  {
    id: 'ini-tridente-sibilante',
    name: 'Tridente Sibilante',
    origin: 'inicial',
    acquired: true,
    location: 'covil',
    pmCost: 3,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+2 contra 🏹 Ataques à distância. Na 1ª rodada, gaste 3 PM para causar 1D+3 de dano automático.'
  },

  // ==================== 16 ITENS ADQUIRIDOS (CHECKLIST) ====================
  {
    id: 'adq-alabarda-sirrannamena',
    name: 'Alabarda de Sirrannamena',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+2 contra Monstros e 🔨 Golpes poderosos.'
  },
  {
    id: 'adq-algoz-allihanna',
    name: 'Algoz de Allihanna',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+2 contra Animais. Oponente perde 1 PV extra por rodada (não afeta Divindades).'
  },
  {
    id: 'adq-anel-barreira',
    name: 'Anel da Barreira',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+2 contra 💥 Chamas ou explosões. Anula todo o dano do 1º ataque bem-sucedido do oponente.'
  },
  {
    id: 'adq-broquel-nordman',
    name: 'Broquel de Nordman',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 1,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'H+1. F+2 contra » Ataques velozes.'
  },
  {
    id: 'adq-coroa-chamas',
    name: 'Coroa de Chamas',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+2 contra Monstros e ⚡ Maior número. Cada 6 em dado de ataque causa 1 de dano automático.'
  },
  {
    id: 'adq-espaldar-intocaveis',
    name: 'Espaldar dos Intocáveis',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'Reduz o dano de qualquer ataque em 1 ponto.'
  },
  {
    id: 'adq-espada-asloth',
    name: 'Espada de Asloth',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 0,
    bonusForca: 1,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+1. Sempre que causar dano, recupere 1 PV.'
  },
  {
    id: 'adq-espada-yugraz',
    name: 'Espada de Yugraz',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+4 nas duas primeiras rodadas de combate.'
  },
  {
    id: 'adq-granadas-elementais',
    name: 'Granadas Elementais',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+2 contra ⚡ Maior número.'
  },
  {
    id: 'adq-lua-minguante',
    name: 'Lua Minguante',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 3,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+2 contra 🏹 Ataques à distância. Na 1ª rodada, gaste 3 PM para causar 1D+5 de dano automático.'
  },
  {
    id: 'adq-luz-estrelas',
    name: 'Luz das Estrelas',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+2 contra Espíritos e 🛡️ Defesa impérvia. Cada 1 ao rolar dados de ataque muda para 6.'
  },
  {
    id: 'adq-martelo-relampagos',
    name: 'Martelo dos Relâmpagos',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 4,
    bonusForca: 1,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: '+2D na jogada de ataque ao custo de 4 PM. Em conjunto com o Martelo dos Trovões, aumenta F em +1.'
  },
  {
    id: 'adq-nuvem-algazara',
    name: 'Nuvem de Al-Gazara',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+2 contra Dragões e 🏹 Ataques à distância.'
  },
  {
    id: 'adq-picareta-marmaduk',
    name: 'Picareta de Marmaduk',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'Se rolar 6 em ambos os dados de ataque, some +6 ao dano.'
  },
  {
    id: 'adq-ruina-civilizacao',
    name: 'Ruína da Civilização',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 0,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+4 contra Humanoides.'
  },
  {
    id: 'adq-slash-calliber',
    name: 'Slash Calliber',
    origin: 'adquirido',
    acquired: false,
    location: 'covil',
    pmCost: 2,
    bonusForca: 0,
    bonusHabilidade: 0,
    bonusPvMax: 0,
    bonusPmMax: 0,
    effect: 'F+2 contra 🛡️ Defesa impérvia e ⚡ Maior número. Na 1ª rodada, gaste 2 PM para causar 4 de dano automático.'
  }
];

function createDefaultState() {
  return {
    version: 2,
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
    spellsUsedThisCombat: [],
    essential: JSON.parse(JSON.stringify(DEFAULT_ESSENTIAL)),
    items: JSON.parse(JSON.stringify(DEFAULT_ITEMS)),
    bonuses: []
  };
}
