// Preços reais consultados diretamente nas páginas de produto da Raízer (https://www.raizerplantasparaabelhas.com.br)
// Consulta em 2026-12-19. Nenhum preço é estimado ou inventado:
// - Itens "disponivel" possuem preço visível na página e data da consulta (2026-12-19).
// - Itens "indisponivel" não exibem preço visível na página (ficam sem priceBrl -> rascunho na Manutenção do admin).

export interface RaizerLivePriceEntry {
  id: string;
  productId?: string;
  sku?: string;
  finalUrl?: string;
  liveTitle: string;
  availability: "disponivel" | "indisponivel";
  priceBrl?: number;
  priceCheckedAt?: string;
  pageCheckedAt: string;
}

export const RAIZER_PRICE_CONSULTED_AT = "2026-12-19";
export const RAIZER_PRICE_CONSULTED_AT_BR = "19/12/2026";

export const RAIZER_MARKETPLACE_LIVE_PRICES: Record<string, RaizerLivePriceEntry> = {
  "raizer-1": {
    "id": "raizer-1",
    "productId": "359026576",
    "sku": "WMER4RNRN",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/50-sementes-de-eucalipto-arco-iris-deglupta-florescimento-precoce",
    "liveTitle": "50 Sementes de Eucalipto Arco Iris (Deglupta) Florescimento precoce",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-2": {
    "id": "raizer-2",
    "productId": "360461850",
    "sku": "2B6TJSV95",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/guamirim-filha-fina-myrcia-splendens",
    "liveTitle": "Guamirim folha Fina - Myrcia Splendens - Mudas com 30cm",
    "availability": "disponivel",
    "priceBrl": 35,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-3": {
    "id": "raizer-3",
    "productId": "364031071",
    "sku": "DY4W2QSGF",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/vassourao-branco-piptocarpha-angustifolia",
    "liveTitle": "Vassourão Branco - Piptocarpha angustifólia",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-4": {
    "id": "raizer-4",
    "productId": "368599954",
    "sku": "2N4FGL3WH",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/tucaneira-citharexylum-myrianthum",
    "liveTitle": "Tucaneira - Citharexylum myrianthum",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-5": {
    "id": "raizer-5",
    "productId": "368628875",
    "sku": "LNWE8E6KU",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/caliandra-vermelha-esponjinha-vermelha-calliandra-tweedii",
    "liveTitle": "Caliandra Vermelha, esponjinha-vermelha - Calliandra Tweedii",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-6": {
    "id": "raizer-6",
    "productId": "380444198",
    "sku": "62SSNWP5M",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/bertalha-coracao--anredera-cordifolia-adorada-pelas-scaptos-asf",
    "liveTitle": "Bertalha Coração - Anredera cordifolia - adorada pelas Scaptos (Asf)",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-7": {
    "id": "raizer-7",
    "productId": "398788645",
    "sku": "PYJ9MYWYR",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/30-sementes-fruta-de-papagaio-pau-gaiola",
    "liveTitle": "30 Sementes Fruta de Papagaio Pau Gaiola",
    "availability": "disponivel",
    "priceBrl": 35,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-8": {
    "id": "raizer-8",
    "productId": "398744446",
    "sku": "BYQLFYALM",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/grumixama-mirim-eugenia-blastantha",
    "liveTitle": "Grumixama Mirim - EUGENIA BLASTANTHA",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-9": {
    "id": "raizer-9",
    "productId": "398745166",
    "sku": "NG5UQF6RK",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/cipo-tayuya-cayaponia-podantha",
    "liveTitle": "Cipó Tayuya - Cayaponia podantha",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-10": {
    "id": "raizer-10",
    "productId": "342440908",
    "sku": "M87Z85J84",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/guamirim-ornado-myrcia-glomerata",
    "liveTitle": "Guamirim Ornado - Myrcia Glomerata",
    "availability": "disponivel",
    "priceBrl": 35,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-11": {
    "id": "raizer-11",
    "productId": "141435067",
    "sku": "Q6LRJZRZF",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/ginseng-brasileiro",
    "liveTitle": "Ginseng Brasileiro",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-12": {
    "id": "raizer-12",
    "productId": "141939666",
    "sku": "WRNXGNF8D",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/clusia-verde",
    "liveTitle": "Clusia Verde",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-13": {
    "id": "raizer-13",
    "productId": "143812292",
    "sku": "9ETY5GUE8",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/chal-chal-allophylus-edulis",
    "liveTitle": "Chal Chal - Allophylus edulis",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-14": {
    "id": "raizer-14",
    "productId": "154072091",
    "sku": "BB8YKRNSR",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/100-sementes-de-carne-de-vaca-clethra-scabra",
    "liveTitle": "100 Sementes de Carne de Vaca (Clethra scabra)",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-15": {
    "id": "raizer-15",
    "productId": "159973448",
    "sku": "MZJ3X6BMX",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/angico-vermelho-anadenanthera-macrocarpa",
    "liveTitle": "Angico Vermelho - Anadenanthera macrocarpa",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-16": {
    "id": "raizer-16",
    "productId": "398743062",
    "sku": "HFTLP2AZ4",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/mourao-de-candeia-croton-triqueter",
    "liveTitle": "Mourão de Candeia - Velame - Croton triqueter Lam. (anteriormente Julocroton triqueter).",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-17": {
    "id": "raizer-17",
    "productId": "56336888",
    "sku": "C9MWJ5YQJ",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/acacia-mangium-a-arvore-do-apicultormeliponicultoragricultor-2020-05-30-22-01-58",
    "liveTitle": "100 sementes de Acácia Mangium a Árvore do Apicultor/Meliponicultor/Agricultor",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-18": {
    "id": "raizer-18",
    "productId": "56141477",
    "sku": "QTEGHRPL4",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/-aroeira-pimenteira-schinus-terebinthifolia-melifera",
    "liveTitle": "100 Sementes de Aroeira Pimenteira - Schinus terebinthifolia Melífera",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-19": {
    "id": "raizer-19",
    "productId": "202950291",
    "sku": "NPEUZZ4Q4",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/dorme-dorme-mimosa-pudica",
    "liveTitle": "Dorme Dorme fornece néctar",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-20": {
    "id": "raizer-20",
    "productId": "199702598",
    "sku": "PXZFLF9A8",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/erva-baleeira-varronia-curassavica",
    "liveTitle": "Erva Baleeira - Medicinal - Melífera",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-21": {
    "id": "raizer-21",
    "productId": "80466184",
    "sku": "BJ75KUREY",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/escova-de-garrafa-branca-callistemon-salignus",
    "liveTitle": "Escova de Garrafa Branca Melífera atrai abelhas sem ferrão e Beija Flores",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-22": {
    "id": "raizer-22",
    "productId": "56205069",
    "sku": "89XZJ4VHC",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/escova-de-garrafa-verde-callistemon-viridiflorus",
    "liveTitle": "ESCOVA DE GARRAFA VERDE. MELÍFERA, RARA",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-23": {
    "id": "raizer-23",
    "productId": "56163137",
    "sku": "F8F4R3LBL",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/escova-de-garrafa-vermelha-callistemon-viminalis",
    "liveTitle": "Escova de Garrafa Vermelha Gigante",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-24": {
    "id": "raizer-24",
    "productId": "273403432",
    "sku": "UBKY2DWXL",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/spinheira-santa-maytenus-ilicifolia",
    "liveTitle": "Espinheira Santa",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-25": {
    "id": "raizer-25",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/eucalipto-arco-iris-eucalyptus-deglupta",
    "liveTitle": "Eucalipto Arco Iris (Deglupta) Florescimento precoce",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-26": {
    "id": "raizer-26",
    "productId": "228794414",
    "sku": "67MGVRR4P",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/eucalipto-citriodora-corymbia-citriodora",
    "liveTitle": "Eucalipto Cheiroso (citriodora)",
    "availability": "disponivel",
    "priceBrl": 20,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-27": {
    "id": "raizer-27",
    "productId": "56452215",
    "sku": "XPBLQYGLZ",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/eucalipto-torelliana-corymbia-torelliana",
    "liveTitle": "Eucalipto Torelliana, Melífero, resiste ao frio intenso (-10 graus)",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-28": {
    "id": "raizer-28",
    "productId": "186329378",
    "sku": "M7RAJGZEF",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/figatil-gymnanthemum-amygdalinum",
    "liveTitle": "Figatíl - Vernonia condensata",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-29": {
    "id": "raizer-29",
    "productId": "224046893",
    "sku": "LEK4N5P79",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/fita-de-moca-muehlenbeckia-platyclada",
    "liveTitle": "Fita-de-moça (homalocladium Platycladum)",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-30": {
    "id": "raizer-30",
    "productId": "228790051",
    "sku": "FACTRH4PB",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/gabiroba-crespa-campomanesia-reitziana",
    "liveTitle": "Gabiroba Crespa - Campomanesia reitziana",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-31": {
    "id": "raizer-31",
    "productId": "315381896",
    "sku": "B2YFA2GB9",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/gabiroba-lisa",
    "liveTitle": "Gabiroba Lisa - Florada Exuberante",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-32": {
    "id": "raizer-32",
    "productId": "364023333",
    "sku": "AQY88K5WN",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/randiuva-pau-polvora-trema-micrantha",
    "liveTitle": "Grandíúva - Pau Pólvora - Trema micrantha contem canabidiol (CBD) em suas Estruturas",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-33": {
    "id": "raizer-33",
    "productId": "247525631",
    "sku": "8426RMJMW",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/grumixama-eugenia-brasiliensis",
    "liveTitle": "Grumixama melífera e frutífera",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-34": {
    "id": "raizer-34",
    "productId": "345510116",
    "sku": "E7KSZS9NL",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/guabiju-myrcianthes-pungens",
    "liveTitle": "Guabiju -Myrcianthes pungens -Mirtilo Brasileiro",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-35": {
    "id": "raizer-35",
    "productId": "56309015",
    "sku": "U6LEHACBT",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/guaco-mikania-glomerata",
    "liveTitle": "Guaco Trepadeira Melífera e Medicinal",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-36": {
    "id": "raizer-36",
    "productId": "90305771",
    "sku": "G779WCTHD",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/guamirim-de-inverno-eugenia-hiemalis",
    "liveTitle": "Guamirim de Inverno floresce no Inverno, atrai abelhas e pássaros",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-37": {
    "id": "raizer-37",
    "productId": "143821768",
    "sku": "624XGQATB",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/guamirim-facho-cravo-calyptranthes-concinna",
    "liveTitle": "Guamirim Facho ou Guamirim Cravo - Calyptranthes concinna",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-38": {
    "id": "raizer-38",
    "productId": "159980361",
    "sku": "TVCF8M8JZ",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/guamirim-folha-larga-calyptranthes-grandifolia",
    "liveTitle": "Guamirim Folha Larga - Calyptranthes grandifolia",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-39": {
    "id": "raizer-39",
    "productId": "141840709",
    "sku": "43ESB9493",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/guanandi-calophyllum-brasiliense",
    "liveTitle": "Guanandi fornece Resina para ASF",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-40": {
    "id": "raizer-40",
    "productId": "190137401",
    "sku": "WZZ7H6KR7",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/inga-anao-inga-vulpina",
    "liveTitle": "Inga Anão - Flores Rosas -resina para abelhas",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-41": {
    "id": "raizer-41",
    "productId": "190134590",
    "sku": "RRWKT2MCY",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/inga-feijao-inga-marginata",
    "liveTitle": "Ingá Feijão - Inga Marginata - Resina para Abelhas",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-42": {
    "id": "raizer-42",
    "productId": "306763020",
    "sku": "Q5PC8MXMY",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/kiri-japones-paulownia-tomentosa",
    "liveTitle": "Kiri Japonês - ornamental e Melifera",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-43": {
    "id": "raizer-43",
    "productId": "401608083",
    "sku": "V3NSEP6UM",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/limonete-aloysia-citrodora",
    "liveTitle": "Limonete - Aloysia citrodora",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-44": {
    "id": "raizer-44",
    "productId": "104533956",
    "sku": "EDBSF3ZUU",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/liquidambar-liquidambar-styraciflua",
    "liveTitle": "Liquidambar ornamental e melífeiro",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-45": {
    "id": "raizer-45",
    "productId": "252344523",
    "sku": "8QJ4FJ2MZ",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/louro-pardo-cordia-trichotoma",
    "liveTitle": "Louro Pardo – Alto Potencial Apícola e Meliponicola",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-46": {
    "id": "raizer-46",
    "productId": "57184124",
    "sku": "S955SE69N",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/alsa-mirra-tetradenia-riparia",
    "liveTitle": "Mirra Melífera, floresce no inverno",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-47": {
    "id": "raizer-47",
    "productId": "79534621",
    "sku": "C4E2L3L2F",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/mofumbo-combretum-leprosum",
    "liveTitle": "Mofumbo - Combretum Leprosum - Melífera e Medicinal",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-48": {
    "id": "raizer-48",
    "productId": "141289864",
    "sku": "TGM8QFJRB",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/odontonema-odontonema-strictum",
    "liveTitle": "Odontonema",
    "availability": "disponivel",
    "priceBrl": 24,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-49": {
    "id": "raizer-49",
    "productId": "226206941",
    "sku": "5WC4DHH5P",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/pau-para-tudo-capsicodendron-dinisii",
    "liveTitle": "Pau para Tudo - Pimenteira - Capsicodendron dinisii",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-50": {
    "id": "raizer-50",
    "productId": "303011408",
    "sku": "RTF7CTEVT",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/peixotoa-catarinensis-trepadeira-nativa",
    "liveTitle": "Peixotoa catarinensis - Trepadeira Nativa de SC em Extinçao - Melifera",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-51": {
    "id": "raizer-51",
    "productId": "174155672",
    "sku": "XWPBC48B5",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/itanga-ana-eugenia-mattosii",
    "liveTitle": "Pitanga-anã, Mini-pitanga, Cambuí-peva, Cambuí-peba - Eugenia mattosii",
    "availability": "disponivel",
    "priceBrl": 35,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-52": {
    "id": "raizer-52",
    "productId": "75592352",
    "sku": "HDBNW4Z8N",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/sabugueiro-sambucus-nigra",
    "liveTitle": "Sabugueiro planta Melífera e Medicinal indicada para Tratamento da Gripe, Resfriado e Febre",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-53": {
    "id": "raizer-53",
    "productId": "251453379",
    "sku": "NDJCH9HMZ",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/tapete-ingles-persicaria-capitata",
    "liveTitle": "TAPETE-INGLÊS - Melífera ideal para Agro Floresta",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-54": {
    "id": "raizer-54",
    "productId": "302957706",
    "sku": "5B3PXZ8U2",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/uvaia-eugenia-pyriformis",
    "liveTitle": "Uvaia - Eugenia pyriformis - Adorada pelas Guaraipos",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-55": {
    "id": "raizer-55",
    "productId": "56205916",
    "sku": "RFF7R6MJA",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/vassoura-de-mel-baccharis-oreophila",
    "liveTitle": "Vassoura de Mel fornece Néctar e Pólen , resistente a Geadas floresce no Inverno",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-56": {
    "id": "raizer-56",
    "productId": "337606372",
    "sku": "QDPFKZ665",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/vitex-agnus-castus",
    "liveTitle": "Vitex Agnus Castus - Arvore da Castidade - fornece Pólen e Néctar para Abelhas",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-57": {
    "id": "raizer-57",
    "productId": "56138547",
    "sku": "7DU2YJ3HG",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/vitex-negundo-abelhas",
    "liveTitle": "Vitex Negundo fornece Pólen e Néctar para Abelhas",
    "availability": "disponivel",
    "priceBrl": 35,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-58": {
    "id": "raizer-58",
    "productId": "252345751",
    "sku": "LUF896PXR",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/carne-de-vaca-clethra-scabra",
    "liveTitle": "Carne de Vaca (Clethra scabra) - Produz Mel Branco",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-59": {
    "id": "raizer-59",
    "productId": "58624989",
    "sku": "HBBEC9LZR",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/-100-sementes-de-acacia-mangium-a-arvore-do-apicultormeliponicultoragricultor",
    "liveTitle": "100 sementes de Escova de Garrafa, ornamental e Melífera",
    "availability": "disponivel",
    "priceBrl": 35,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-60": {
    "id": "raizer-60",
    "productId": "242135062",
    "sku": "SED8T4WTN",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/-guaco-trepadeira-melifera-e-medicinal",
    "liveTitle": "100 sementes de Guaco Trepadeira Melífera e Medicinal",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-61": {
    "id": "raizer-61",
    "productId": "56337791",
    "sku": "SS8N5EVAH",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/-vassoura-de-mel-fornece-nectar-e-polen-resistente-a-geadas-floresce-no-inverno",
    "liveTitle": "100 sementes de Vassoura de Mel fornece Néctar e Pólen , resistente a Geadas floresce no Inverno",
    "availability": "disponivel",
    "priceBrl": 40,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-62": {
    "id": "raizer-62",
    "productId": "56337505",
    "sku": "PLQQ45FTZ",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/canudo-de-pito-mabea-fistulifera",
    "liveTitle": "15 sementes de Canudo de Pito ou Mamoninha do Mato (Árvore que pinga Néctar)",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-63": {
    "id": "raizer-63",
    "productId": "100963062",
    "sku": "JREBBUH5Q",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/abelia-abelia-grandiflora",
    "liveTitle": "Abélia Arbusto Melífero com cheiro de Mel",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-64": {
    "id": "raizer-64",
    "productId": "141844918",
    "sku": "VN8RCGDRD",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/abre-caminho-justicia-gendarussa",
    "liveTitle": "Abre Caminho Melífera ideal para cercas Vivas",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-65": {
    "id": "raizer-65",
    "productId": "91491052",
    "sku": "5HTLUJHHU",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/acacia-mimosa-floresce-no-inverno-muito-visitada-por-abelhas",
    "liveTitle": "Acácia Mimosa floresce no inverno muito visitada por abelhas",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-66": {
    "id": "raizer-66",
    "productId": "143811246",
    "sku": "F76D8LSNZ",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/araca-mulato-eugenia-multicostata",
    "liveTitle": "Araça Mulato Eugenia multicostata",
    "availability": "disponivel",
    "priceBrl": 35,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-67": {
    "id": "raizer-67",
    "productId": "306725225",
    "sku": "VLNRM2GVY",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/araca-vermelho-psidium-cattleyanum",
    "liveTitle": "Araçá Vermelho - Psidium cattleyanum - Muito visitada pelas ASFs",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-68": {
    "id": "raizer-68",
    "productId": "56371240",
    "sku": "QZF2ZH89K",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/strapeia-branca-dombeya-natalensis",
    "liveTitle": "Astrapeia Branca fonte de néctar para as abelhas no inverno",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-69": {
    "id": "raizer-69",
    "productId": "57679703",
    "sku": "4DH9C3L7P",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/astrapeia-rosa-dombeya-wallichii",
    "liveTitle": "10 estacas de Astrapeia rosa, fonte de néctar para as abelhas no inverno",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-70": {
    "id": "raizer-70",
    "productId": "81850620",
    "sku": "BJJTXQKHS",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/bracatinga-mimosa-scabrella",
    "liveTitle": "Bracatinga - Mimosa scabrella (Melífera) Mel de Melato",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-71": {
    "id": "raizer-71",
    "productId": "247523183",
    "sku": "5BGBF6QMC",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/callisia-fragrans",
    "liveTitle": "Callisia Fragans",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-72": {
    "id": "raizer-72",
    "productId": "337671810",
    "sku": "ZUZ3PHZUX",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/camboim-folha-verde-myrcia-selloi",
    "liveTitle": "Camboim Folha Verde - Myrcia Selloi",
    "availability": "disponivel",
    "priceBrl": 35,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-73": {
    "id": "raizer-73",
    "productId": "345517703",
    "sku": "B9MRN3XSJ",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/cambuca-plinia-edulis",
    "liveTitle": "Cambucá - Plinia edulis - Frutífera e Melífera",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-74": {
    "id": "raizer-74",
    "productId": "403219176",
    "sku": "VBRPC78XB",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/vcn901r3p-urucum-bixa-orellana",
    "liveTitle": "30 Sementes de Urucum - Bixa orellana",
    "availability": "disponivel",
    "priceBrl": 25,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-75": {
    "id": "raizer-75",
    "productId": "302962225",
    "sku": "NMHUZF282",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/araca-amarelo-psidium-cattleyanum-muito-visitada-pelas-asfs",
    "liveTitle": "Araçá Amarelo - Psidium cattleyanum - Muito visitada pelas ASFs",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-76": {
    "id": "raizer-76",
    "productId": "303002701",
    "sku": "YK5CUNQ3A",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/falsa-vinha-visitada-por-tubunas-jatais-e-mirins",
    "liveTitle": "Falsa-Vinha visitada por Tubunas / jatais e Mirins",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-77": {
    "id": "raizer-77",
    "productId": "304254031",
    "sku": "RL6VHD6EB",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/petreia-flor-de-sao-miguel-petrea-volubilis",
    "liveTitle": "Petreia - Flor de São Miguel - Petrea volubilis",
    "availability": "disponivel",
    "priceBrl": 40,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-78": {
    "id": "raizer-78",
    "productId": "306804365",
    "sku": "G5CGMC734",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/mini-erica-ou-falsa-erica-melifera",
    "liveTitle": "Mini Erica ou Falsa Erica - Melífera",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-79": {
    "id": "raizer-79",
    "productId": "199896300",
    "sku": "AFEGYYXD7",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/astrapeia-lilas-de-nairobi--dombeya-burgessiae",
    "liveTitle": "Astrapeia Lilás de Nairóbi - Dombeya burgessiae",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-80": {
    "id": "raizer-80",
    "productId": "92939597",
    "sku": "MB29V33JK",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/cipo-uva-melifera-produz-mel-claro",
    "liveTitle": "Cipó Uva Melífera produz Mel Claro",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-81": {
    "id": "raizer-81",
    "productId": "220662883",
    "sku": "2ANZ2QJET",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/pau-formiga",
    "liveTitle": "Pau Formiga",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-82": {
    "id": "raizer-82",
    "productId": "220668187",
    "sku": "J9FH754R4",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/fruta-de-papagaio-pau-gaiola-ou-tamanqueira",
    "liveTitle": "Fruta de Papagaio ,Pau Gaiola ou Tamanqueira",
    "availability": "disponivel",
    "priceBrl": 20,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-83": {
    "id": "raizer-83",
    "productId": "83724495",
    "sku": "FR6S4BQZB",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/rosa",
    "liveTitle": "Ora Pro Nobis Rosa",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-84": {
    "id": "raizer-84",
    "productId": "92745379",
    "sku": "U2J2MF96K",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/vitex-negundo",
    "liveTitle": "30 Sementes de Vitex Negundo fornece Pólen e Néctar para Abelhas",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-85": {
    "id": "raizer-85",
    "productId": "92746369",
    "sku": "GT8P3RRA9",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/30-sementes-de-dorme-dorme",
    "liveTitle": "30 sementes de Dorme Dorme - Dormideira - Mimosa Pudica",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-86": {
    "id": "raizer-86",
    "productId": "56128836",
    "sku": "KQCKEBRQF",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/canudo-de-pito",
    "liveTitle": "Canudo de Pito ou Mamoninha do Mato (Árvore que pinga Néctar)",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-87": {
    "id": "raizer-87",
    "productId": "101081883",
    "sku": "27VZXZH24",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/campari-groselha-do-ceilao-melifera",
    "liveTitle": "Campari - Groselha do Ceilão - Melífera",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-88": {
    "id": "raizer-88",
    "productId": "224232654",
    "sku": "2TQAJCSFB",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/camboim-folha-fina-myrciaria-tenella",
    "liveTitle": "Camboim Folha Fina - (Myrciaria tenella) Floresce no inverno",
    "availability": "disponivel",
    "priceBrl": 35,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-89": {
    "id": "raizer-89",
    "productId": "224418021",
    "sku": "QS3RYLNUU",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/embira-daphnopsis-fasciculata-boa-para-abelhas-e-passaros",
    "liveTitle": "Embira - Daphnopsis fasciculata Boa para abelhas e pássaros",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-90": {
    "id": "raizer-90",
    "productId": "226205743",
    "sku": "DRXT83D55",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/guamirim-branco-guamirim-brasiliensis",
    "liveTitle": "Guamirim Branco - Guamirim Brasiliensis",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-91": {
    "id": "raizer-91",
    "productId": "226210738",
    "sku": "Z4942YX3V",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/guamirim-do-brejo-myrcia-oblongata",
    "liveTitle": "Guamirim do Brejo - Myrcia oblongata",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-92": {
    "id": "raizer-92",
    "productId": "241512572",
    "sku": "QSVPB4QKP",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/cebolinha-de-jardim-bulbine",
    "liveTitle": "Cebolinha de Jardim - Bulbine",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-93": {
    "id": "raizer-93",
    "productId": "241535996",
    "sku": "R8U5VHW7H",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/aroeira-assobiadeira-schinus-polygama",
    "liveTitle": "Aroeira Assobiadeira - Schinus polygama",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-94": {
    "id": "raizer-94",
    "productId": "337604053",
    "sku": "2GXX5BFC2",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/araca-de-macaco-araca-azul-psychotria-suterella",
    "liveTitle": "Araçá-de-macaco - Araçá Azul - (Psychotria suterella)",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-95": {
    "id": "raizer-95",
    "productId": "323253796",
    "sku": "LUEJF9LYN",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/brinco-de-indio-cojoba-arborea",
    "liveTitle": "Brinco de Índio - Cojoba arborea",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-96": {
    "id": "raizer-96",
    "productId": "324421161",
    "sku": "C2P7DF88B",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/cereja-de-santa-catarina-eugenia-cereja",
    "liveTitle": "Cereja de Santa Catarina - Eugenia Cereja",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-97": {
    "id": "raizer-97",
    "productId": "329115212",
    "sku": "N356Z6WWT",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/cpvlv2vb0-angico-vermelho-anadenanthera-macrocarpa",
    "liveTitle": "Angico Branco - Anadenanthera colubrina",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-98": {
    "id": "raizer-98",
    "productId": "252340067",
    "sku": "3324WC2BR",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/uvaia-do-visconde-inga-bau-melifera-e-saborosa",
    "liveTitle": "Uvaia do Visconde - Ingá Baú - melífera e saborosa",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-99": {
    "id": "raizer-99",
    "productId": "249660449",
    "sku": "WQXDTQPHG",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/eucalipto-permanente",
    "liveTitle": "Eucalipto Floresce Ano Todo em Regiões quentes ( sem Geada)",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-100": {
    "id": "raizer-100",
    "productId": "267843028",
    "sku": "B66E42JTW",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/c1ffml6zu-erva-santaalfazema-do-brasil-aloysia-gratissima-melifera",
    "liveTitle": "40 Sementes de Erva santa/Alfazema do Brasil -Aloysia gratissima (Melífera)",
    "availability": "disponivel",
    "priceBrl": 40,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-101": {
    "id": "raizer-101",
    "productId": "400169654",
    "sku": "R6EKBQMQ2",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/nespera-eriobotrya-japonica",
    "liveTitle": "Nêspera - Eriobotrya japônica",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-102": {
    "id": "raizer-102",
    "productId": "400170995",
    "sku": "VHJDGEE2A",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/urucum-bixa-orellana",
    "liveTitle": "Urucum - Bixa orellana",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-103": {
    "id": "raizer-103",
    "productId": "400171562",
    "sku": "XRK67VPVZ",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/goiaba-serrana-acca-sellowiana",
    "liveTitle": "Goiaba Serrana - Acca sellowiana",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-104": {
    "id": "raizer-104",
    "productId": "174159609",
    "sku": "WMKYM7NKQ",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/cambui-roxo-eugenia-candolleana",
    "liveTitle": "CAMBUÍ ROXO (Eugenia candolleana)",
    "availability": "disponivel",
    "priceBrl": 35,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-105": {
    "id": "raizer-105",
    "productId": "186427853",
    "sku": "2CLRE7FFA",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/dedaleiro-lafoensia-pacari-melifera",
    "liveTitle": "Dedaleiro - Lafoensia pacari - Melífera",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-106": {
    "id": "raizer-106",
    "productId": "186435653",
    "sku": "ZQA95RJUL",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/manto-branco-turbina-corymbosa",
    "liveTitle": "Manto Branco - Turbina corymbosa",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-107": {
    "id": "raizer-107",
    "productId": "187623073",
    "sku": "TCFNEJM8X",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/alfavacao",
    "liveTitle": "Alfavação",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-108": {
    "id": "raizer-108",
    "productId": "190245804",
    "sku": "644LHW26D",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/piricanta",
    "liveTitle": "Piracanta",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-109": {
    "id": "raizer-109",
    "productId": "190254484",
    "sku": "C9T3GP2NH",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/casca-d-anta",
    "liveTitle": "Casca D Anta",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-110": {
    "id": "raizer-110",
    "productId": "56315322",
    "sku": "62TP2E43T",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/amor-agarradinho-branco-adorado-pelas-mandacaias",
    "liveTitle": "Amor Agarradinho Branco - Adorado pelas Mandaçaias",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-111": {
    "id": "raizer-111",
    "productId": "56102073",
    "sku": "98HY4QGCA",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/bracatinga-rosa-melifera",
    "liveTitle": "Bracatinga Rosa - Melífera",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-112": {
    "id": "raizer-112",
    "productId": "56102618",
    "sku": "9F8H6S7JK",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/amor-agarradinho-rosa",
    "liveTitle": "Amor Agarradinho Rosa - Melífera",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-113": {
    "id": "raizer-113",
    "productId": "56114921",
    "sku": "AZN6JTJX7",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/margarida-em-arvore-melifera",
    "liveTitle": "Margarida em Arvore - Melífera",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-114": {
    "id": "raizer-114",
    "productId": "56136867",
    "sku": "5EUXCL2BZ",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/acacia-mangium-a-arvore-do-apicultormeliponicultoragricultor-",
    "liveTitle": "Acácia Mangium a Árvore do Apicultor/Meliponicultor/Agricultor",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-115": {
    "id": "raizer-115",
    "productId": "56139501",
    "sku": "FV3CR64AL",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/a-arvore-do-cha-melaleuca-alternifolia-melifera",
    "liveTitle": "Flocos de Neve (Melaleuca alternifolia) Melífera",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-116": {
    "id": "raizer-116",
    "productId": "56141044",
    "sku": "46ZTQHW37",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/aroeira-pimenteira-schinus-terebinthifolia-melifera",
    "liveTitle": "Aroeira Pimenteira - Schinus terebinthifolia Melífera",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-117": {
    "id": "raizer-117",
    "productId": "56162887",
    "sku": "SGUUPF935",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/cabeludinha-ou-jabuticaba-amarela-plinia-glomerata-fornece-nectar",
    "liveTitle": "Cabeludinha ou jabuticaba Amarela ( Plinia glomerata) Fornece Néctar",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-118": {
    "id": "raizer-118",
    "productId": "56204814",
    "sku": "DKUUF2RY5",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/calabura-muntingia-calabura-excelente-para-abelhas",
    "liveTitle": "Calabura (Muntingia calabura) Excelente para Abelhas",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-119": {
    "id": "raizer-119",
    "productId": "56205593",
    "sku": "C4CCHWKWP",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/fruto-do-sabia-e-alimento-para-abelhas",
    "liveTitle": "Fruto do Sabiá e Alimento para Abelhas",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-120": {
    "id": "raizer-120",
    "productId": "56306355",
    "sku": "W95CSQKTP",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/callisia-warszewicziana-espironema-tripogandra-dragaozinho-melifera",
    "liveTitle": "Callisia warszewicziana (Espironema, Tripogandra, Dragãozinho) Melífera",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-121": {
    "id": "raizer-121",
    "productId": "56311321",
    "sku": "P69ZLHB4S",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/caliandra-rosa-melifera",
    "liveTitle": "Caliandra Rosa Melífera",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-122": {
    "id": "raizer-122",
    "productId": "56315322",
    "sku": "62TP2E43T",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/amor-agarradinho-branco-adorado-pelas-mandacaias",
    "liveTitle": "Amor Agarradinho Branco - Adorado pelas Mandaçaias",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-123": {
    "id": "raizer-123",
    "productId": "56336561",
    "sku": "FJR4FXKZF",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/xwjalbv5r-cipo-cafe-amarelo-melifera",
    "liveTitle": "15 Sementes de Cipó Café Amarelo - Melífera",
    "availability": "disponivel",
    "priceBrl": 25,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-124": {
    "id": "raizer-124",
    "productId": "56337226",
    "sku": "WL85KUTEG",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/d02cvp52c-bracatinga-rosa-melifera",
    "liveTitle": "30 sementes - Bracatinga Rosa - Melífera",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-125": {
    "id": "raizer-125",
    "productId": "56369514",
    "sku": "W6W6R269J",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/mutre-aloysia-virgata-a-planta-preferida-dos-meliponicultores",
    "liveTitle": "Mutre (Aloysia virgata) a Planta Preferida dos Meliponicultores",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-126": {
    "id": "raizer-126",
    "productId": "56370881",
    "sku": "SUCEZ4LHP",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/erva-santaalfazema-do-brasil-aloysia-gratissima-melifera",
    "liveTitle": "Erva santa/Alfazema do Brasil -Aloysia gratissima (Melífera)",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-127": {
    "id": "raizer-127",
    "productId": "57183905",
    "sku": "VCUAW9FSJ",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/aroeira-salsa-melifera-e-medicinal",
    "liveTitle": "Aroeira Salsa - Melífera e Medicinal",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-128": {
    "id": "raizer-128",
    "productId": "57196762",
    "sku": "SBQB8E5BT",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/caliandra-branca-esponjinha-gigantecaliandra-da-folha-larga-melifera-e-rara",
    "liveTitle": "Caliandra Branca , Esponjinha Gigante,Caliandra da Folha Larga, Melífera e rara",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-129": {
    "id": "raizer-129",
    "productId": "57858583",
    "sku": "M9UKGYBLG",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/eucalyptus-ptychocarpaornamental-e-melifero",
    "liveTitle": "Eucalyptus ptychocarpa,ornamental e Melífero",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-130": {
    "id": "raizer-130",
    "productId": "58625193",
    "sku": "DQ6YYQWD5",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/assa-peixe",
    "liveTitle": "200 sementes de Assa peixe. Melífera e Medicinal",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-131": {
    "id": "raizer-131",
    "productId": "58800276",
    "sku": "86G57SNWN",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/-amor-agarradinho-rosa-melifera",
    "liveTitle": "20 sementes de Amor Agarradinho Rosa - Melífera",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-132": {
    "id": "raizer-132",
    "productId": "58803059",
    "sku": "MKUUSL6MU",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/3g9dx6lu5-aroeira-salsa-melifera-e-medicinal",
    "liveTitle": "30 sementes Aroeira Salsa - Melífera e Medicinal",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-133": {
    "id": "raizer-133",
    "productId": "65843985",
    "sku": "GVZYGPBUC",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/lc0iq4md8-astrapeia-branca-fonte-de-nectar-para-as-abelhas-no-inverno",
    "liveTitle": "20 sementes de Astrapeia Branca fonte de néctar para as abelhas no inverno",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-134": {
    "id": "raizer-134",
    "productId": "74056208",
    "sku": "RPFUVJDJC",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/30-sementes-de-guamirim-de-inverno-atrai-abelhas-e-passaros",
    "liveTitle": "20 sementes de Guamirim de Inverno atrai abelhas e pássaros",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-135": {
    "id": "raizer-135",
    "productId": "74056853",
    "sku": "UNV85T4DM",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/30-sementes-de-acacia-mimosa-floresce-no-inverno-muito-visitada-por-abelhas",
    "liveTitle": "30 sementes de Acácia Mimosa floresce no inverno muito visitada por abelhas",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-136": {
    "id": "raizer-136",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/cipo-cafe-adorado-pelas-abelhas-floresce-no-outono",
    "liveTitle": "Cipó café adorado pelas Abelhas floresce no outono",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-137": {
    "id": "raizer-137",
    "productId": "77641891",
    "sku": "XL5R92BSP",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/paineira-rosa-nativa-melifera-ornamental-e-resistente-ao-frio",
    "liveTitle": "Paineira Rosa, Nativa, Melífera, ornamental e resistente ao frio",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-138": {
    "id": "raizer-138",
    "productId": "78999795",
    "sku": "FSDYS37X6",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/cafezeiro-do-mato-melifera-medicinal-e-com-perfume-de-mel",
    "liveTitle": "Cafezeiro do Mato, Melífera, Medicinal e com perfume de mel",
    "availability": "disponivel",
    "priceBrl": 30,
    "priceCheckedAt": "2026-12-19",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-139": {
    "id": "raizer-139",
    "productId": "79000730",
    "sku": "QHUMKG9BJ",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/30-sementes-de-cafezeiro-do-mato-melifera-medicinal-e-com-perfume-de-mel",
    "liveTitle": "30 sementes de Cafezeiro do Mato, Melífera, Medicinal e com perfume de mel",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  },
  "raizer-140": {
    "id": "raizer-140",
    "productId": "81584819",
    "sku": "W8DTW3J36",
    "finalUrl": "https://www.raizerplantasparaabelhas.com.br/30-sementes-de-cipo-uva-melifera-produz-mel-claro-sementes-frescas-colhidas-em-dez",
    "liveTitle": "10 Sementes de Cipó Uva Melífera produz Mel Claro",
    "availability": "indisponivel",
    "pageCheckedAt": "2026-12-19"
  }
};
