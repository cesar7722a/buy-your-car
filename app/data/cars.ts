import type { Car } from "~/types"

const DEFAULT_COLORS = [
  { id: "white", name: "Branco Atlas", hex: "#F5F7FA" },
  { id: "silver", name: "Prata Metálico", hex: "#B9C2CC" },
  { id: "navy", name: "Azul Profundo", hex: "#002C5F" },
  { id: "black", name: "Preto Abismo", hex: "#141A21" },
]

const STANDARD_ACCESSORIES = [
  {
    id: "acc-mats",
    name: "Tapetes em borracha originais",
    description: "Conjunto completo dianteiro e traseiro resistente a poeira e chuva.",
    priceAoa: 145000,
  },
  {
    id: "acc-tint",
    name: "Película de protecção solar",
    description: "Película térmica homologada com redução de raios UV.",
    priceAoa: 280000,
  },
  {
    id: "acc-dashcam",
    name: "Câmara de bordo Full HD",
    description: "Gravação contínua com sensor de impacto e visão nocturna.",
    priceAoa: 320000,
  },
  {
    id: "acc-rack",
    name: "Barras de tejadilho transversais",
    description: "Estrutura em alumínio anodizado para transporte de bagagem.",
    priceAoa: 490000,
  },
]

/**
 * Dados simulados (EXEMPLO FICTÍCIO) de 9 modelos Hyundai para Angola.
 */
export const SEED_CARS: Car[] = [
  {
    id: "car-grand-i10",
    slug: "grand-i10",
    name: "Grand i10",
    category: "citadino",
    fuel: "Gasolina",
    transmission: "Manual",
    seats: 5,
    power: "83 cv",
    consumption: "5,4 L/100 km",
    description:
      "Ágil no trânsito urbano de Luanda e económico no dia-a-dia. O Grand i10 combina dimensões compactas com um interior surpreendentemente espaçoso.",
    highlights: [
      "Ecrã táctil de 8\" com Apple CarPlay e Android Auto",
      "Ar condicionado com saídas traseiras",
      "Câmara de marcha-atrás e sensores de estacionamento",
      "Consumo reduzido para deslocações urbanas",
    ],
    specs: [
      {
        group: "Motor & Desempenho",
        items: [
          { label: "Motorização", value: "1.2 MPI 4 cilindros" },
          { label: "Potência máxima", value: "83 cv @ 6.000 rpm" },
          { label: "Transmissão", value: "Manual de 5 velocidades" },
          { label: "Consumo combinado", value: "5,4 L/100 km" },
        ],
      },
      {
        group: "Dimensões & Capacidade",
        items: [
          { label: "Lugares", value: "5" },
          { label: "Bagageira", value: "260 litros" },
          { label: "Depósito", value: "37 litros" },
        ],
      },
    ],
    versions: [
      {
        id: "grand-i10-essential",
        name: "1.2 Essential (Exemplo)",
        priceAoa: 14800000,
        equipment: ["Direcção assistida", "Vidros eléctricos dianteiros", "Duplo airbag frontal", "ABS"],
      },
      {
        id: "grand-i10-comfort",
        name: "1.2 Comfort (Exemplo)",
        priceAoa: 16900000,
        equipment: ["Ecrã táctil 8\"", "Câmara traseira", "Jantes em liga leve 15\"", "Ar condicionado"],
      },
    ],
    colors: DEFAULT_COLORS.slice(0, 3),
    galleryImageIds: [
      "grand-i10-gallery-1",
      "grand-i10-gallery-2",
      "grand-i10-gallery-3",
      "grand-i10-gallery-4",
    ],
    cardImageId: "grand-i10-card",
    heroImageId: "grand-i10-hero",
    accessories: STANDARD_ACCESSORIES.slice(0, 3),
    status: "active",
    featured: false,
  },
  {
    id: "car-i20",
    slug: "i20",
    name: "i20",
    category: "citadino",
    fuel: "Gasolina",
    transmission: "Automática",
    seats: 5,
    power: "100 cv",
    consumption: "5,8 L/100 km",
    description:
      "Design desportivo e tecnologia inteligente num citadino versátil, preparado para a cidade e viagens interprovinciais.",
    highlights: [
      "Painel de instrumentos digital de 10,25\"",
      "Assistência de manutenção na faixa de rodagem",
      "Carregamento sem fios para telemóvel",
    ],
    specs: [
      {
        group: "Motor & Desempenho",
        items: [
          { label: "Motorização", value: "1.0 T-GDI Turbo" },
          { label: "Potência máxima", value: "100 cv @ 4.500 rpm" },
          { label: "Transmissão", value: "Automática DCT 7 velocidades" },
          { label: "Consumo combinado", value: "5,8 L/100 km" },
        ],
      },
      {
        group: "Dimensões & Capacidade",
        items: [
          { label: "Lugares", value: "5" },
          { label: "Bagageira", value: "352 litros" },
          { label: "Depósito", value: "40 litros" },
        ],
      },
    ],
    versions: [
      {
        id: "i20-comfort",
        name: "1.0 Comfort (Exemplo)",
        priceAoa: 19500000,
        equipment: ["Ecrã 8\"", "Sensores traseiros", "Cruise control", "6 airbags"],
      },
      {
        id: "i20-style",
        name: "1.0 Style (Exemplo)",
        priceAoa: 22400000,
        equipment: ["Painel digital 10,25\"", "Faróis Full LED", "Jantes 17\"", "Chave inteligente"],
      },
    ],
    colors: DEFAULT_COLORS,
    galleryImageIds: ["i20-gallery-1", "i20-gallery-2", "i20-gallery-3", "i20-gallery-4"],
    cardImageId: "i20-card",
    heroImageId: "i20-hero",
    accessories: STANDARD_ACCESSORIES.slice(0, 3),
    status: "active",
    featured: false,
  },
  {
    id: "car-accent",
    slug: "accent",
    name: "Accent",
    category: "sedan",
    fuel: "Gasolina",
    transmission: "Automática",
    seats: 5,
    power: "115 cv",
    consumption: "6,2 L/100 km",
    description:
      "Elegância executiva, robustez de suspensão e eficiência comprovada nas estradas angolanas.",
    highlights: [
      "Bagageira ampla de 528 litros",
      "Suspensão reforçada para maior conforto",
      "Transmissão automática suave IVT",
    ],
    specs: [
      {
        group: "Motor & Desempenho",
        items: [
          { label: "Motorização", value: "1.5 MPI" },
          { label: "Potência máxima", value: "115 cv @ 6.300 rpm" },
          { label: "Transmissão", value: "Automática IVT" },
          { label: "Consumo combinado", value: "6,2 L/100 km" },
        ],
      },
      {
        group: "Dimensões & Capacidade",
        items: [
          { label: "Lugares", value: "5" },
          { label: "Bagageira", value: "528 litros" },
          { label: "Depósito", value: "45 litros" },
        ],
      },
    ],
    versions: [
      {
        id: "accent-gl",
        name: "1.5 GL (Exemplo)",
        priceAoa: 21800000,
        equipment: ["Ar condicionado automático", "Ecrã 8\"", "Câmara de ré", "Controlo de estabilidade"],
      },
      {
        id: "accent-gls",
        name: "1.5 GLS (Exemplo)",
        priceAoa: 24600000,
        equipment: ["Estofos em pele sintética", "Faróis LED", "Botão Start/Stop", "Jantes 16\""],
      },
    ],
    colors: DEFAULT_COLORS,
    galleryImageIds: ["accent-gallery-1", "accent-gallery-2", "accent-gallery-3", "accent-gallery-4"],
    cardImageId: "accent-card",
    heroImageId: "accent-hero",
    accessories: STANDARD_ACCESSORIES.slice(0, 3),
    status: "active",
    featured: true,
  },
  {
    id: "car-elantra",
    slug: "elantra",
    name: "Elantra",
    category: "sedan",
    fuel: "Híbrido",
    transmission: "Automática",
    seats: 5,
    power: "141 cv",
    consumption: "4,7 L/100 km",
    description:
      "Berlina moderna com linhas arrojadas, tecnologia híbrida eficiente e conforto superior para executivos e famílias.",
    highlights: [
      "Sistema híbrido com consumo reduzido",
      "Ecrã panorâmico duplo de 10,25\"",
      "Travagem autónoma de emergência",
    ],
    specs: [
      {
        group: "Motor & Desempenho",
        items: [
          { label: "Motorização", value: "1.6 GDI Híbrido" },
          { label: "Potência combinada", value: "141 cv" },
          { label: "Transmissão", value: "Automática DCT 6 velocidades" },
          { label: "Consumo combinado", value: "4,7 L/100 km" },
        ],
      },
      {
        group: "Dimensões & Capacidade",
        items: [
          { label: "Lugares", value: "5" },
          { label: "Bagageira", value: "474 litros" },
          { label: "Depósito", value: "42 litros" },
        ],
      },
    ],
    versions: [
      {
        id: "elantra-executive",
        name: "1.6 Hybrid Executive (Exemplo)",
        priceAoa: 31500000,
        equipment: ["Ecrã duplo 10,25\"", "Bancos ventilados", "Sensor de ângulo morto", "Tecto de abrir"],
      },
      {
        id: "elantra-limited",
        name: "1.6 Hybrid Limited (Exemplo)",
        priceAoa: 34800000,
        equipment: ["Sistema de som Bose", "Bancos em pele", "Cruise control adaptativo", "Jantes 17\""],
      },
    ],
    colors: DEFAULT_COLORS,
    galleryImageIds: [
      "elantra-gallery-1",
      "elantra-gallery-2",
      "elantra-gallery-3",
      "elantra-gallery-4",
    ],
    cardImageId: "elantra-card",
    heroImageId: "elantra-hero",
    accessories: STANDARD_ACCESSORIES.slice(0, 3),
    status: "active",
    featured: false,
  },
  {
    id: "car-creta",
    slug: "creta",
    name: "Creta",
    category: "suv",
    fuel: "Gasolina",
    transmission: "Automática",
    seats: 5,
    power: "115 cv",
    consumption: "6,8 L/100 km",
    description:
      "O SUV compacto mais versátil de Angola. Altura ao solo elevada, habitabilidade generosa e manutenção acessível.",
    highlights: [
      "Altura ao solo de 190 mm ideal para todo o piso",
      "Tecto panorâmico disponível",
      "Modos de condução Normal, Eco e Sport",
    ],
    specs: [
      {
        group: "Motor & Desempenho",
        items: [
          { label: "Motorização", value: "1.5 MPI" },
          { label: "Potência máxima", value: "115 cv @ 6.300 rpm" },
          { label: "Transmissão", value: "Automática IVT" },
          { label: "Consumo combinado", value: "6,8 L/100 km" },
        ],
      },
      {
        group: "Dimensões & Capacidade",
        items: [
          { label: "Lugares", value: "5" },
          { label: "Altura ao solo", value: "190 mm" },
          { label: "Bagageira", value: "433 litros" },
        ],
      },
    ],
    versions: [
      {
        id: "creta-comfort",
        name: "1.5 Comfort (Exemplo)",
        priceAoa: 23500000,
        equipment: ["Ecrã 8\"", "Câmara de ré", "Barras de tejadilho", "Jantes 17\""],
      },
      {
        id: "creta-elegance",
        name: "1.5 Elegance (Exemplo)",
        priceAoa: 26900000,
        equipment: ["Tecto panorâmico", "Bancos em pele", "Carregador sem fios", "Ar condicionado digital"],
      },
      {
        id: "creta-ultimate",
        name: "1.5 Ultimate (Exemplo)",
        priceAoa: 29400000,
        equipment: ["Câmara 360°", "Painel digital", "Bancos ventilados", "Faróis Full LED"],
      },
    ],
    colors: [
      ...DEFAULT_COLORS,
      { id: "titan-grey", name: "Cinza Titânio", hex: "#5C646D" },
    ],
    galleryImageIds: ["creta-gallery-1", "creta-gallery-2", "creta-gallery-3", "creta-gallery-4"],
    cardImageId: "creta-card",
    heroImageId: "creta-hero",
    accessories: STANDARD_ACCESSORIES,
    status: "active",
    featured: true,
  },
  {
    id: "car-kona",
    slug: "kona",
    name: "Kona",
    category: "suv",
    fuel: "Eléctrico",
    transmission: "Automática",
    seats: 5,
    power: "204 cv",
    consumption: "14,7 kWh/100 km",
    description:
      "SUV futurista 100% eléctrico com autonomia alargada, silêncio absoluto a bordo e resposta imediata.",
    highlights: [
      "Autonomia até 484 km (ciclo WLTP)",
      "Carregamento rápido de 10% a 80% em 41 minutos",
      "Ecrã curvo panorâmico duplo",
    ],
    specs: [
      {
        group: "Motor & Bateria",
        items: [
          { label: "Motorização", value: "Eléctrico 64,8 kWh" },
          { label: "Potência máxima", value: "204 cv" },
          { label: "Autonomia WLTP", value: "484 km" },
          { label: "Transmissão", value: "Automática de velocidade única" },
        ],
      },
      {
        group: "Dimensões & Capacidade",
        items: [
          { label: "Lugares", value: "5" },
          { label: "Bagageira", value: "466 litros" },
        ],
      },
    ],
    versions: [
      {
        id: "kona-ev-standard",
        name: "EV Comfort 64 kWh (Exemplo)",
        priceAoa: 38900000,
        equipment: ["Ecrã 12,3\"", "Bomba de calor", "Cabo de carregamento doméstico", "Assistente de faixa"],
      },
      {
        id: "kona-ev-premium",
        name: "EV Premium 64 kWh (Exemplo)",
        priceAoa: 42500000,
        equipment: ["Head-up display", "Bancos aquecidos e ventilados", "Câmara 360°", "Portão traseiro eléctrico"],
      },
    ],
    colors: DEFAULT_COLORS,
    galleryImageIds: ["kona-gallery-1", "kona-gallery-2", "kona-gallery-3", "kona-gallery-4"],
    cardImageId: "kona-card",
    heroImageId: "kona-hero",
    accessories: STANDARD_ACCESSORIES.slice(0, 3),
    status: "active",
    featured: false,
  },
  {
    id: "car-tucson",
    slug: "tucson",
    name: "Tucson",
    category: "suv",
    fuel: "Gasolina",
    transmission: "Automática",
    seats: 5,
    power: "180 cv",
    consumption: "7,4 L/100 km",
    description:
      "Referência entre os SUV médios. O Tucson alia presença marcante, conforto familiar e segurança activa de última geração.",
    highlights: [
      "Luzes diurnas paramétricas integradas na grelha",
      "Tracção integral HTRAC nas versões superiores",
      "Bagageira de 620 litros e bancos traseiros rebatíveis",
    ],
    specs: [
      {
        group: "Motor & Desempenho",
        items: [
          { label: "Motorização", value: "1.6 T-GDI Turbo" },
          { label: "Potência máxima", value: "180 cv @ 5.500 rpm" },
          { label: "Transmissão", value: "Automática DCT 7 velocidades" },
          { label: "Consumo combinado", value: "7,4 L/100 km" },
        ],
      },
      {
        group: "Dimensões & Capacidade",
        items: [
          { label: "Lugares", value: "5" },
          { label: "Bagageira", value: "620 litros" },
          { label: "Depósito", value: "54 litros" },
        ],
      },
    ],
    versions: [
      {
        id: "tucson-comfort",
        name: "1.6 T-GDI Comfort (Exemplo)",
        priceAoa: 34900000,
        equipment: ["Faróis LED", "Ecrã 10,25\"", "Câmara de marcha-atrás", "Jantes 18\""],
      },
      {
        id: "tucson-elegance",
        name: "1.6 T-GDI Elegance 4x4 (Exemplo)",
        priceAoa: 39800000,
        equipment: ["Tracção HTRAC 4x4", "Tecto panorâmico", "Bancos em pele eléctricos", "Portão eléctrico"],
      },
      {
        id: "tucson-nline",
        name: "1.6 T-GDI N Line (Exemplo)",
        priceAoa: 43500000,
        equipment: ["Kit estético N Line", "Jantes 19\"", "Suspensão adaptativa", "Sistema de som Krell"],
      },
    ],
    colors: [
      ...DEFAULT_COLORS,
      { id: "amazon-grey", name: "Cinza Amazónia", hex: "#505A54" },
    ],
    galleryImageIds: [
      "tucson-gallery-1",
      "tucson-gallery-2",
      "tucson-gallery-3",
      "tucson-gallery-4",
    ],
    cardImageId: "tucson-card",
    heroImageId: "tucson-hero",
    accessories: STANDARD_ACCESSORIES,
    status: "active",
    featured: true,
  },
  {
    id: "car-santa-fe",
    slug: "santa-fe",
    name: "Santa Fe",
    category: "suv",
    fuel: "Gasóleo",
    transmission: "Automática",
    seats: 7,
    power: "202 cv",
    consumption: "6,9 L/100 km",
    description:
      "SUV familiar de 7 lugares com motorização diesel robusta, tracção integral e acabamentos de classe executiva.",
    highlights: [
      "Configuração espaçosa de 7 lugares",
      "Motor 2.2 CRDi com elevado binário",
      "Selectores de terreno para areia, lama e estrada",
    ],
    specs: [
      {
        group: "Motor & Desempenho",
        items: [
          { label: "Motorização", value: "2.2 CRDi Diesel" },
          { label: "Potência máxima", value: "202 cv @ 3.800 rpm" },
          { label: "Transmissão", value: "Automática DCT 8 velocidades" },
          { label: "Consumo combinado", value: "6,9 L/100 km" },
        ],
      },
      {
        group: "Dimensões & Capacidade",
        items: [
          { label: "Lugares", value: "7" },
          { label: "Bagageira (5 lug.)", value: "634 litros" },
          { label: "Depósito", value: "67 litros" },
        ],
      },
    ],
    versions: [
      {
        id: "santa-fe-executive",
        name: "2.2 CRDi Executive 4x4 (Exemplo)",
        priceAoa: 51500000,
        equipment: ["7 lugares", "Tracção 4x4 HTRAC", "Câmara 360°", "Bancos em pele"],
      },
      {
        id: "santa-fe-calligraphy",
        name: "2.2 CRDi Calligraphy (Exemplo)",
        priceAoa: 56900000,
        equipment: ["Pele Nappa", "Head-up display", "Tecto panorâmico", "Estacionamento remoto"],
      },
    ],
    colors: DEFAULT_COLORS,
    galleryImageIds: [
      "santa-fe-gallery-1",
      "santa-fe-gallery-2",
      "santa-fe-gallery-3",
      "santa-fe-gallery-4",
    ],
    cardImageId: "santa-fe-card",
    heroImageId: "santa-fe-hero",
    accessories: STANDARD_ACCESSORIES,
    status: "active",
    featured: true,
  },
  {
    id: "car-palisade",
    slug: "palisade",
    name: "Palisade",
    category: "suv",
    fuel: "Gasolina",
    transmission: "Automática",
    seats: 7,
    power: "295 cv",
    consumption: "10,2 L/100 km",
    description:
      "O topo de gama da Hyundai. Espaço incomparável para 7 passageiros, conforto de primeira classe e motor V6 potente.",
    highlights: [
      "Motor 3.8 V6 atmosférico de resposta imponente",
      "Segunda fila com bancos individuais reclináveis",
      "Climatização automática tri-zona",
    ],
    specs: [
      {
        group: "Motor & Desempenho",
        items: [
          { label: "Motorização", value: "3.8 V6 GDI" },
          { label: "Potência máxima", value: "295 cv @ 6.000 rpm" },
          { label: "Transmissão", value: "Automática de 8 velocidades" },
          { label: "Consumo combinado", value: "10,2 L/100 km" },
        ],
      },
      {
        group: "Dimensões & Capacidade",
        items: [
          { label: "Lugares", value: "7" },
          { label: "Bagageira (5 lug.)", value: "704 litros" },
          { label: "Depósito", value: "71 litros" },
        ],
      },
    ],
    versions: [
      {
        id: "palisade-luxury",
        name: "3.8 V6 Luxury AWD (Exemplo)",
        priceAoa: 61800000,
        equipment: ["Tracção AWD", "Bancos Capitão 2.ª fila", "Som Harman Kardon", "Tecto panorâmico"],
      },
      {
        id: "palisade-calligraphy",
        name: "3.8 V6 Calligraphy AWD (Exemplo)",
        priceAoa: 64900000,
        equipment: ["Pele Nappa acolchoada", "Jantes 20\"", "Suspensão autonivelante", "Câmara 360°"],
      },
    ],
    colors: DEFAULT_COLORS,
    galleryImageIds: [
      "palisade-gallery-1",
      "palisade-gallery-2",
      "palisade-gallery-3",
      "palisade-gallery-4",
    ],
    cardImageId: "palisade-card",
    heroImageId: "palisade-hero",
    accessories: STANDARD_ACCESSORIES,
    status: "active",
    featured: false,
  },
]
