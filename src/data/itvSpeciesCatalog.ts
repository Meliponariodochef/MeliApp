import { BeeSpecies } from '../types';

const ITV_SOURCE = 'Guia ITV (Luciano Costa, 2019) & Coleção Camargo (RPSP/USP)';

interface ItvSeed {
  id: string;
  popularName: string;
  scientificName: string;
  group: 'melipona' | 'trigona' | 'plebeia' | 'outros';
  nestingCategory: 'oco_arvore' | 'ninho_externo' | 'cupinzeiro';
  bodySizeMm: string;
  recommendedBoxModel: string;
  honeyYieldPerYear: string;
  aggressiveness: 'Mansa' | 'Muito Mansa' | 'Defensiva' | 'Ativa';
  difficulty: 'Fácil' | 'Média' | 'Avançada';
  description: string;
  honeyMoistureRange: string;
  avatarBg: string;
  region: string;
  biome: string;
  nestingType: string;
  swarmingPeriod: string;
  flightRange: string;
  morphologyNotes: string;
  nestEntranceNotes: string;
  pages: string;
  fieldAlert?: BeeSpecies['fieldAlert'];
  similarSpeciesDiff?: BeeSpecies['similarSpeciesDiff'];
}

/**
 * Verified live-bee photographs (Creative Commons / iNaturalist & Luciano Costa / ITV field photos)
 * replacing pinned museum plates as the primary worker photo whenever available.
 * The Coleção Camargo (RPSP/USP) scientific plate remains preserved as guideImageUrl.
 */
const LIVE_BEE_PHOTO_CREDITS: Record<string, string> = {
  urucu_boca_de_renda: 'Foto: Thiago Carvalho (Abelha viva — iNaturalist, CC-BY-NC)',
  urucu_amarela_amazonica: 'Foto: Carlos Alexandre Mattos Raposo (Abelha viva — iNaturalist, CC-BY)',
  urucu_timida: 'Foto: Sidnei Dantas (Abelha viva — iNaturalist, CC-BY-SA)',
  urucu_barriga_preta: 'Foto: Wagner Nogueira (Abelha viva — iNaturalist, CC-BY-NC)',
  urucu_olho_verde: 'Foto: Edwin Morales (Abelha viva — iNaturalist, CC-BY-NC)',
  urucu_boca_de_ralo: 'Foto: Zhaoqi Leng (Abelha viva — iNaturalist, CC-BY-NC)',
  urucu_boi: 'Foto: Dan Brown - Wild Discovery tours (Abelha viva — iNaturalist, CC-BY-NC)',
  manduri_amazonia: 'Foto: Esteban Diego Koch (Abelha viva — iNaturalist, CC-BY-NC)',
  bora_mansa: 'Foto: Esteban Diego Koch (Abelha viva — iNaturalist, CC-BY-NC)',
  bico_de_vidro: 'Foto: Alexander Galvão (Abelha viva — iNaturalist, CC-BY-NC-SA)',
  tataira_vermelha: 'Foto: Matheus M. Santos (Abelha viva — iNaturalist, CC-BY-NC)',
  abelha_necrofaga: 'Foto: César Machado Nunes Teixeira (Abelha viva — iNaturalist, CC-BY-NC)',
  bora_mansa_laranja: 'Foto: Nereston (Nelinho) Camargo (Abelha viva — iNaturalist, CC-BY-NC)',
  olho_de_vidro: 'Foto: Thomas Shahan (Abelha viva — iNaturalist, CC-BY-NC)',
  mumbuca_femorata: 'Foto: Luciano Costa (Operárias vivas em campo — Guia ITV, Belém 2019)',
  canudo_amarela: 'Foto: Luciano Costa (Operárias vivas em campo — Guia ITV, Belém 2019)',
  canudo_preta: 'Foto: Fellipe Silva (Abelha viva — iNaturalist, CC-BY-NC)',
  abelha_piranha: 'Foto: Sean McCann (Abelha viva — iNaturalist, CC-BY-NC)',
  jatai_negra: 'Foto: César Machado Nunes Teixeira (Abelha viva — iNaturalist, CC-BY-NC)',
  irai_punctata: 'Foto: Luciano Costa (Operárias vivas em campo — Guia ITV, Belém 2019)',
  marmelada_longipes: 'Foto: Luciano Costa (Operária viva em campo — Guia ITV, Belém 2019)',
  moca_branca: 'Foto: Luciano Costa (Operárias vivas em campo — Guia ITV, Belém 2019)',
  abelha_mosquito_alvarengai: 'Foto: Luciano Costa (Operárias vivas em campo — Guia ITV, Belém 2019)',
  abelha_mosquito_minima: 'Foto: luisgabriel007 (Abelha viva — iNaturalist, CC0)',
  abelha_mosquito_nataliae: 'Foto: Luciano Costa (Operárias vivas em campo — Guia ITV, Belém 2019)',
  abelha_formiga: 'Foto: Luciano Costa (Operárias vivas em campo — Guia ITV, Belém 2019)',
  irapua_vermelha: 'Foto: César Favacho (Abelha viva — iNaturalist, CC-BY-NC)',
  irapua_amazonensis: 'Foto enviada pelo usuário (Abelha viva — Acervo do Meliponário)',
  mosquito_cupira: 'Foto: Luciano Costa (Operária viva em campo — Guia ITV, Belém 2019)',
  cupira_amarela_vicina: 'Foto: Diogo Luiz (Abelha viva — iNaturalist, CC-BY)',
  jatai_negra_cupira: 'Foto: Guilherme (Abelha viva — iNaturalist, CC-BY-NC)',
  cupira_amarela_chanchamayoensis: 'Foto: Ronaldo Garcia (Abelha viva — iNaturalist, CC-BY-NC)',
};

const CUSTOM_LIVE_BEE_URLS: Record<string, string> = {
  irapua_amazonensis: '/assets/aistudio/trigona_amaz2_87f98ebf.jpeg',
};

function buildItvSpecies(seed: ItvSeed): BeeSpecies {
  const plateUrl = `/species/itv/${seed.id}_worker.jpg`;
  const liveCredit = LIVE_BEE_PHOTO_CREDITS[seed.id];
  const workerUrl = CUSTOM_LIVE_BEE_URLS[seed.id] || (liveCredit ? `/species/itv/${seed.id}_live.jpg` : plateUrl);
  const entryUrl = `/species/itv/${seed.id}_entry.jpg`;
  const plateCredit = 'Prancha: Coleção Entomológica "Prof. J.M.F. Camargo" (RPSP/FFCLRP-USP) — Guia ITV';
  const workerCredit = liveCredit || plateCredit;
  const entryCredit = 'Foto: Luciano Costa (Entrada do Ninho — Guia ITV, Belém 2019)';

  return {
    id: seed.id,
    popularName: seed.popularName,
    scientificName: seed.scientificName,
    nome_popular: seed.popularName,
    nome_cientifico: seed.scientificName,
    group: seed.group,
    nestingCategory: seed.nestingCategory,
    bodySizeMm: seed.bodySizeMm,
    recommendedBoxModel: seed.recommendedBoxModel,
    honeyYieldPerYear: seed.honeyYieldPerYear,
    aggressiveness: seed.aggressiveness,
    difficulty: seed.difficulty,
    description: seed.description,
    honeyMoistureRange: seed.honeyMoistureRange,
    avatarBg: seed.avatarBg,
    region: seed.region,
    biome: seed.biome,
    nestingType: seed.nestingType,
    swarmingPeriod: seed.swarmingPeriod,
    flightRange: seed.flightRange,
    imageUrl: workerUrl,
    entryImageUrl: entryUrl,
    nestImageUrl: entryUrl,
    guideImageUrl: plateUrl,
    url_foto_especie: workerUrl,
    url_foto_entrada: entryUrl,
    url_foto_guia: plateUrl,
    photoCredit: workerCredit,
    entryPhotoCredit: entryCredit,
    guidePhotoCredit: plateCredit,
    morphologyNotes: seed.morphologyNotes,
    nestEntranceNotes: seed.nestEntranceNotes,
    fieldAlert: seed.fieldAlert,
    similarSpeciesDiff: seed.similarSpeciesDiff,
    sourceCredit: ITV_SOURCE,
    literatureReference: `COSTA, L. Guia Fotográfico de Identificação de Abelhas Sem Ferrão, para Resgate em Áreas de Supressão Florestal. Belém: Instituto Tecnológico Vale (ITV), 2019. p. ${seed.pages}. ISBN 978-85-94365-05-7. Operárias: RPSP/FFCLRP-USP; Camargo & Pedro (2013).`,
    images: {
      worker: {
        url: workerUrl,
        fallbackUrl: plateUrl,
        credit: workerCredit,
        title: liveCredit ? `Operária viva de ${seed.popularName}` : `Prancha Morfológica de ${seed.popularName}`,
        alt: `Operária de ${seed.popularName} (${seed.scientificName})`,
      },
      entry: {
        url: entryUrl,
        credit: entryCredit,
        title: `Entrada de ${seed.popularName}`,
        alt: `Entrada natural do ninho de ${seed.popularName} (${seed.scientificName})`,
      },
      guide: {
        url: plateUrl,
        credit: plateCredit,
        title: `Diagnose de ${seed.popularName}`,
        alt: `Prancha taxonômica com escala de ${seed.popularName}`,
      },
      nest: {
        url: entryUrl,
        credit: entryCredit,
        title: `Ninho e Entrada de ${seed.popularName}`,
        alt: `Estrutura de entrada da colônia de ${seed.popularName}`,
      },
    },
  };
}

const ITV_SEEDS: ItvSeed[] = [
  // =========================================================================
  // A. NIDIFICAM EM OCOS DE ÁRVORES — GÊNERO MELIPONA (8 novas espécies)
  // =========================================================================
  {
    id: 'urucu_boca_de_renda',
    popularName: 'Uruçu-Boca-de-Renda / Uruçu-Preta',
    scientificName: 'Melipona seminigra pernigra (Moure & Kerr, 1950)',
    group: 'melipona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~10 mm',
    recommendedBoxModel: 'INPA (20x20 cm interno) ou Nordestina',
    honeyYieldPerYear: '2.5 a 5.0 Litros/ano',
    aggressiveness: 'Mansa',
    difficulty: 'Fácil',
    description:
      'Uma das principais Melipona criadas na Amazônia Oriental. Mede cerca de 10 mm, tem corpo predominantemente preto com pilosidade bege nas laterais do tórax e primeiro segmento abdominal âmbar. Famosa pela entrada em corneta rendada feita de barro e resina.',
    honeyMoistureRange: '25% - 30%',
    avatarBg: 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-700',
    region: 'Norte e Centro-Oeste (PA, AM, MT, TO, MA, AP)',
    biome: 'Amazônia e Ecótono Amazônia-Cerrado',
    nestingType: 'Ocos em troncos e galhos de árvores de médio e grande porte',
    swarmingPeriod: 'Julho a Novembro (Estação seca amazônica)',
    flightRange: '1.500m a 2.500m',
    morphologyNotes:
      'Operárias com cerca de 10 mm de comprimento. Coloração predominantemente preta, pilosidade das laterais do tórax em cor bege e primeiro tergito do abdômen em coloração âmbar característica.',
    nestEntranceNotes:
      'Tubo em forma de corneta com as bordas finamente rendadas, construído em barro misturado com resinas vegetais. Sentinelas permanecem distribuídas ao redor de toda a borda da corneta.',
    pages: '10-11',
    similarSpeciesDiff: {
      compareWith: 'Uruçu-Boi (Melipona fuliginosa)',
      description: 'Ambas são Melipona pretas amazônicas, mas diferem muito em porte e na arquitetura da entrada.',
      keyPoints: [
        'M. seminigra pernigra: ~10 mm, primeiro tergito âmbar, pilosidade bege lateral e entrada em corneta rendada.',
        'M. fuliginosa: ~15 mm (muito maior e robusta), corpo totalmente preto e entrada com resinas vermelhas e sementes de lacre (Vismia sp.).',
      ],
    },
  },
  {
    id: 'urucu_amarela_amazonica',
    popularName: 'Uruçu-Amarela (Amazônica)',
    scientificName: 'Melipona flavolineata (Friese, 1900)',
    group: 'melipona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '9–10 mm',
    recommendedBoxModel: 'INPA (18x18 ou 20x20 cm interno)',
    honeyYieldPerYear: '2.0 a 4.0 Litros/ano',
    aggressiveness: 'Mansa',
    difficulty: 'Fácil',
    description:
      'Espécie amazônica muito apreciada na meliponicultura do Pará e Maranhão pela docilidade e produção de mel fino. Mede 9–10 mm, com corpo predominantemente amarelo e cabeça, dorso do tórax e parte das pernas mais escurecidos.',
    honeyMoistureRange: '25% - 29%',
    avatarBg: 'bg-yellow-100 dark:bg-yellow-950/60 text-yellow-900 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700',
    region: 'Norte e Meio-Norte (PA, MA, TO, AP, MT)',
    biome: 'Amazônia Oriental e Cerrado',
    nestingType: 'Ocos de árvores em florestas de terra firme e capoeiras',
    swarmingPeriod: 'Julho a Dezembro',
    flightRange: '1.200m a 2.000m',
    morphologyNotes:
      'Abelhas medindo cerca de 9–10 mm de comprimento. Coloração predominantemente amarela com cabeça, dorso do tórax e parte das pernas mais escurecidos que o restante do corpo.',
    nestEntranceNotes:
      'Em ninhos naturais, a entrada é formada por uma espécie de "cachimbo" ou tubo curto de batumen (barro com resina) projetado para fora do tronco.',
    pages: '12-13',
    similarSpeciesDiff: {
      compareWith: 'Uruçu-Tímida (Melipona puncticollis)',
      description: 'As operárias de ambas são amarelas e muito semelhantes à primeira vista, mas a entrada do ninho separa as duas espécies facilmente em campo.',
      keyPoints: [
        'M. flavolineata: 9–10 mm; entrada natural em forma de cachimbo de batumen.',
        'M. puncticollis: 8–9 mm; entrada formada por pequeno orifício cercado por projeções radiais de barro e resina.',
      ],
    },
  },
  {
    id: 'urucu_timida',
    popularName: 'Uruçu-Tímida',
    scientificName: 'Melipona puncticollis (Friese, 1902)',
    group: 'melipona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '8–9 mm',
    recommendedBoxModel: 'INPA (18x18 cm interno)',
    honeyYieldPerYear: '1.0 a 2.5 Litros/ano',
    aggressiveness: 'Muito Mansa',
    difficulty: 'Média',
    description:
      'Melipona amazônica dócil e discreta, medindo 8–9 mm, com coloração predominantemente amarela muito semelhante à Uruçu-amarela (M. flavolineata), sendo facilmente diferenciada em campo pela entrada com raias radiais de barro e resina.',
    honeyMoistureRange: '25% - 29%',
    avatarBg: 'bg-yellow-100 dark:bg-yellow-950/60 text-yellow-800 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700',
    region: 'Norte e Meio-Norte (PA, AM, MA, TO, AP, MT)',
    biome: 'Amazônia',
    nestingType: 'Ocos de troncos e galhos de árvores florestais',
    swarmingPeriod: 'Agosto a Dezembro',
    flightRange: '1.000m a 1.800m',
    morphologyNotes:
      'Abelhas com cerca de 8–9 mm de comprimento, coloração predominantemente amarela semelhante às operárias de M. flavolineata, com distinção morfológica fina no clípeo e tórax.',
    nestEntranceNotes:
      'Pequeno orifício central (comporta uma abelha por vez), cercado por projeções radiais de barro com resinas (geoprópolis) diretamente sobre a casca da árvore.',
    pages: '16-17',
    similarSpeciesDiff: {
      compareWith: 'Uruçu-Amarela Amazônica (Melipona flavolineata)',
      description: 'Embora as operárias amarelas sejam muito parecidas, a arquitetura da entrada permite identificação segura em campo.',
      keyPoints: [
        'M. puncticollis: pequeno orifício cercado por projeções radiais de barro com resinas (sem cachimbo).',
        'M. flavolineata: entrada em formato de cachimbo projetado de batumen.',
      ],
    },
  },
  {
    id: 'urucu_barriga_preta',
    popularName: 'Uruçu-da-Barriga-Preta',
    scientificName: 'Melipona melanoventer (Schwarz, 1932)',
    group: 'melipona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '11–12 mm',
    recommendedBoxModel: 'INPA (20x20 cm interno)',
    honeyYieldPerYear: '2.0 a 4.0 Litros/ano',
    aggressiveness: 'Mansa',
    difficulty: 'Média',
    description:
      'Melipona amazônica robusta de 11–12 mm, reconhecível pelo forte contraste entre o tórax amarelo-dourado e o abdômen castanho-escuro. Muito relevante em programas de resgate de fauna na Amazônia Oriental.',
    honeyMoistureRange: '25% - 30%',
    avatarBg: 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-400 dark:border-amber-700',
    region: 'Norte e Meio-Norte (PA, MA, TO, AM, MT)',
    biome: 'Amazônia',
    nestingType: 'Ocos de árvores de grande porte em mata primária',
    swarmingPeriod: 'Julho a Novembro',
    flightRange: '1.500m a 2.500m',
    morphologyNotes:
      'Operárias robustas com 11–12 mm de comprimento. Coloração predominantemente amarela no tórax (pilosidade densa) contrastando fortemente com o abdômen castanho-escuro a enegrecido.',
    nestEntranceNotes:
      'Pequeno orifício de entrada cercado por projeções radiais de barro com resinas (geoprópolis), padrão clássico das Melipona florestais.',
    pages: '18-19',
    similarSpeciesDiff: {
      compareWith: 'Uruçu-de-Olho-Verde (Melipona nebulosa)',
      description: 'Ambas têm porte robusto (11–12 mm) e entrada radial idêntica, mas diferem claramente na coloração do tórax e dos olhos.',
      keyPoints: [
        'M. melanoventer: tórax predominantemente amarelo brilhante e abdômen castanho-escuro.',
        'M. nebulosa: corpo castanho-escuro, pilosidade marrom no dorso do tórax, bege nas laterais e olhos esverdeados.',
      ],
    },
  },
  {
    id: 'urucu_olho_verde',
    popularName: 'Uruçu-de-Olho-Verde',
    scientificName: 'Melipona nebulosa (Camargo, 1988)',
    group: 'melipona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '11–12 mm',
    recommendedBoxModel: 'INPA (20x20 cm interno)',
    honeyYieldPerYear: '1.5 a 3.5 Litros/ano',
    aggressiveness: 'Mansa',
    difficulty: 'Média',
    description:
      'Espécie robusta da Amazônia (11–12 mm) que chama atenção pelos olhos compostos esverdeados em operárias vivas. Corpo predominantemente castanho-escuro com pilosidade marrom no dorso do tórax e bege nas laterais.',
    honeyMoistureRange: '25% - 30%',
    avatarBg: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
    region: 'Norte (PA, AM, AC, RO, AP, MT)',
    biome: 'Amazônia',
    nestingType: 'Ocos de árvores vivas em floresta densa',
    swarmingPeriod: 'Julho a Novembro',
    flightRange: '1.500m a 2.500m',
    morphologyNotes:
      'Abelhas robustas medindo 11–12 mm de comprimento. Corpo predominantemente castanho-escuro, pilosidade marrom no dorso do tórax e bege nas laterais. Olhos esverdeados muito diagnósticos.',
    nestEntranceNotes:
      'Pequeno orifício cercado por projeções radiais de barro com resinas, semelhante às entradas de M. melanoventer e M. puncticollis.',
    pages: '20-21',
  },
  {
    id: 'urucu_boca_de_ralo',
    popularName: 'Uruçu-Boca-de-Ralo',
    scientificName: 'Melipona paraensis (Ducke, 1916)',
    group: 'melipona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~10 mm',
    recommendedBoxModel: 'INPA (20x20 cm interno)',
    honeyYieldPerYear: '1.5 a 3.0 Litros/ano',
    aggressiveness: 'Mansa',
    difficulty: 'Média',
    description:
      'Melipona amazônica inconfundível pela arquitetura da entrada: o batumen ao redor da abertura circular é cheio de pequenos furos, lembrando um ralo ou peneira. Operárias medem cerca de 10 mm com pilosidade cor de cobre no tórax.',
    honeyMoistureRange: '25% - 30%',
    avatarBg: 'bg-orange-100 dark:bg-orange-950/60 text-orange-900 dark:text-orange-300 border-orange-300 dark:border-orange-700',
    region: 'Norte (PA, AM, AP, RR, RO)',
    biome: 'Amazônia',
    nestingType: 'Ocos de árvores em mata amazônica úmida',
    swarmingPeriod: 'Agosto a Dezembro',
    flightRange: '1.200m a 2.000m',
    morphologyNotes:
      'Operárias medindo cerca de 10 mm de comprimento. Coloração predominantemente castanho-escura, destacando-se pela bela pilosidade cor de cobre (ferrugínea) no tórax.',
    nestEntranceNotes:
      'Projeção de abertura circular cercada por uma placa de batumen (barro e resina) toda pontuada por pequenos orifícios de ventilação, lembrando um ralo ou peneira.',
    pages: '22-23',
  },
  {
    id: 'urucu_boi',
    popularName: 'Uruçu-Boi',
    scientificName: 'Melipona fuliginosa (Lepeletier, 1836)',
    group: 'melipona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~15 mm',
    recommendedBoxModel: 'INPA Grande (25x25 cm interno)',
    honeyYieldPerYear: '3.0 a 6.0 Litros/ano',
    aggressiveness: 'Ativa',
    difficulty: 'Avançada',
    description:
      'Uma das maiores abelhas sem ferrão do mundo (~15 mm)! Predominantemente preta e imponente, decora a entrada do ninho com resinas coloridas (frequentemente vermelhas) e sementes de lacre (Vismia sp.).',
    honeyMoistureRange: '26% - 31%',
    avatarBg: 'bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-100 border-stone-400 dark:border-stone-600',
    region: 'Norte, Centro-Oeste e Nordeste (PA, AM, AC, RO, AP, RR, MT, TO, MA, BA)',
    biome: 'Amazônia e Mata Atlântica Setentrional',
    nestingType: 'Ocos amplos em árvores de grande porte',
    swarmingPeriod: 'Agosto a Janeiro',
    flightRange: '2.000m a 3.500m',
    morphologyNotes:
      'Abelhas muito grandes e robustas, medindo cerca de 15 mm de comprimento. Coloração predominantemente preta intensa com asas escurecidas/amareladas.',
    nestEntranceNotes:
      'Tubo curto de barro com resinas, geralmente ornamentado com resinas coloridas vivas (vermelho é muito frequente) e sementes de lacre (Vismia sp.) aderidas ao redor da entrada.',
    pages: '24-25',
  },
  {
    id: 'manduri_amazonia',
    popularName: 'Manduri-da-Amazônia',
    scientificName: 'Melipona amazonica (Schulz, 1905)',
    group: 'melipona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '7–8 mm',
    recommendedBoxModel: 'INPA (16x16 ou 18x18 cm interno)',
    honeyYieldPerYear: '1.0 a 2.0 Litros/ano',
    aggressiveness: 'Mansa',
    difficulty: 'Média',
    description:
      'Melipona de porte compacto (7–8 mm) amplamente distribuída na Bacia Amazônica. Corpo preto ou castanho-escuro com nítidas faixas amarelas transversais no abdômen e entrada radial de barro e resina.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700',
    region: 'Norte e Centro-Oeste (PA, AM, AC, RO, MT, TO, MA)',
    biome: 'Amazônia',
    nestingType: 'Ocos de troncos e galhos de árvores florestais',
    swarmingPeriod: 'Julho a Dezembro',
    flightRange: '1.000m a 1.800m',
    morphologyNotes:
      'Operárias medindo cerca de 7–8 mm de comprimento. Cor predominante preta ou castanho-escura, com faixas bem definidas de coloração amarela no abdômen.',
    nestEntranceNotes:
      'Pequeno orifício cercado por projeções radiais de barro com resinas, semelhante às entradas de M. puncticollis, M. melanoventer e M. nebulosa.',
    pages: '26-27',
  },

  // =========================================================================
  // B. NIDIFICAM EM OCOS DE ÁRVORES — DEMAIS GÊNEROS (20 novas espécies)
  // =========================================================================
  {
    id: 'bora_mansa',
    popularName: 'Borá-Mansa',
    scientificName: 'Tetragona goettei (Friese, 1900)',
    group: 'trigona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~8 mm',
    recommendedBoxModel: 'INPA (18x18 cm interno)',
    honeyYieldPerYear: '1.5 a 3.0 Litros/ano',
    aggressiveness: 'Mansa',
    difficulty: 'Média',
    description:
      'Diferente da Borá comum (T. clavipes), é bem mais dócil. Mede cerca de 8 mm, com corpo predominantemente amarelo e dorso da cabeça, tórax e extremidade das pernas posteriores enegrecidos.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-yellow-100 dark:bg-yellow-950/60 text-yellow-800 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700',
    region: 'Norte e Centro-Oeste (PA, AM, AC, RO, MT, MA)',
    biome: 'Amazônia',
    nestingType: 'Ocos de árvores em florestas tropicais',
    swarmingPeriod: 'Agosto a Dezembro',
    flightRange: '1.000m a 1.600m',
    morphologyNotes:
      'Abelhas medindo cerca de 8 mm de comprimento. Corpo predominantemente amarelo com região dorsal da cabeça e do tórax, bem como a parte distal do último par de pernas, enegrecidas.',
    nestEntranceNotes:
      'Entrada feita com resinas e barro formando uma abertura circular de aspecto umedecido/brilhante.',
    pages: '32-33',
  },
  {
    id: 'bico_de_vidro',
    popularName: 'Abelha-Bico-de-Vidro',
    scientificName: 'Tetragona dorsalis (Smith, 1854)',
    group: 'trigona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '5–6 mm',
    recommendedBoxModel: 'INPA (15x15 cm interno)',
    honeyYieldPerYear: '0.8 a 1.5 Litros/ano',
    aggressiveness: 'Mansa',
    difficulty: 'Média',
    description:
      'Pequena Tetragona (5–6 mm) de corpo amarelo e dorso escurecido, batizada pelo inconfundível tubo de entrada translúcido feito de resina pura com aspecto vítreo brilhante.',
    honeyMoistureRange: '23% - 27%',
    avatarBg: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700',
    region: 'Norte, Nordeste e Centro-Oeste (PA, AM, AP, RR, RO, AC, MA, TO, MT, CE)',
    biome: 'Amazônia e Cerrado',
    nestingType: 'Ocos em troncos e galhos de árvores',
    swarmingPeriod: 'Agosto a Janeiro',
    flightRange: '800m a 1.400m',
    morphologyNotes:
      'Operárias medindo cerca de 5–6 mm de comprimento. Corpo predominantemente amarelo com dorso da cabeça e do tórax e porção distal do último par de pernas escurecidos.',
    nestEntranceNotes:
      'Tubo alongado construído em resina translúcida com aspecto vítreo muito característico.',
    pages: '34-35',
  },
  {
    id: 'abelha_de_fogo_preta',
    popularName: 'Abelha-de-Fogo-Preta / Tataíra-Preta',
    scientificName: 'Oxytrigona obscura (Friese, 1900)',
    group: 'trigona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~5 mm',
    recommendedBoxModel: 'Somente Resgate / Conservação (Não indicada para criação doméstica)',
    honeyYieldPerYear: 'Não indicada (Defesa cáustica)',
    aggressiveness: 'Defensiva',
    difficulty: 'Avançada',
    description:
      'Abelha silvestre de cerca de 5 mm, preta, com cabeça distintamente mais larga que o tórax e abdômen estreito e alongado. Ao se defender, libera odor forte de perfume e secreção mandibular cáustica que causa queimaduras na pele.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-rose-100 dark:bg-rose-950/60 text-rose-900 dark:text-rose-300 border-rose-400 dark:border-rose-700',
    region: 'Norte e Centro-Oeste (PA, AM, AP, RR, RO, AC, MT)',
    biome: 'Amazônia',
    nestingType: 'Ocos de árvores vivas em floresta fechada',
    swarmingPeriod: 'Agosto a Dezembro',
    flightRange: '800m a 1.500m',
    morphologyNotes:
      'Abelhas medindo cerca de 5 mm. Coloração predominantemente preta. Cabeça distintamente mais larga que o tórax e mais larga que alta; abdômen estreito e alongado.',
    nestEntranceNotes:
      'Abertura em fenda feita de cerúmen enrijecido, podendo ter formato de linha vertical, inclinada, horizontal ou em "Y".',
    pages: '36-37',
    fieldAlert: {
      type: 'caustic',
      title: 'Alerta de Resgate — Secreção Cáustica (Queimaduras)',
      message:
        'As operárias de Oxytrigona liberam um forte odor de perfume ao atacar e produzem secreção mandibular cáustica (ácido fórmico/ésteres) que provoca queimaduras dolorosas e bolhas na pele. Em resgates florestais, utilize vestimenta completa e luvas fechadas.',
    },
    similarSpeciesDiff: {
      compareWith: 'Tataíra-Vermelha (Oxytrigona flaveola)',
      description: 'Ambas pertencem ao gênero Oxytrigona, têm a mesma cabeça larga e secreção cáustica, diferindo pela coloração.',
      keyPoints: [
        'O. obscura: ~5 mm, corpo predominantemente preto; fenda de entrada vertical, inclinada, horizontal ou em "Y".',
        'O. flaveola: ~6 mm, corpo predominantemente alaranjado com possíveis manchas escuras; fenda de entrada vertical.',
      ],
    },
  },
  {
    id: 'tataira_vermelha',
    popularName: 'Tataíra-Vermelha / Abelha-de-Fogo',
    scientificName: 'Oxytrigona flaveola (Friese, 1900)',
    group: 'trigona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~6 mm',
    recommendedBoxModel: 'Somente Resgate / Conservação (Não indicada para criação doméstica)',
    honeyYieldPerYear: 'Não indicada (Defesa cáustica)',
    aggressiveness: 'Defensiva',
    difficulty: 'Avançada',
    description:
      'Tataíra amazônica (~6 mm) de coloração predominantemente alaranjada (podendo apresentar manchas escuras no dorso do tórax e abdômen). Cabeça mais larga que o tórax e fenda vertical rígida de cerúmen. Secreção mandibular cáustica.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-rose-100 dark:bg-rose-950/60 text-rose-900 dark:text-rose-300 border-rose-400 dark:border-rose-700',
    region: 'Norte, Centro-Oeste e Meio-Norte (PA, AM, AC, RO, MT, TO, MA)',
    biome: 'Amazônia',
    nestingType: 'Ocos de árvores em florestas tropicais',
    swarmingPeriod: 'Agosto a Dezembro',
    flightRange: '800m a 1.500m',
    morphologyNotes:
      'Operárias medindo cerca de 6 mm. Coloração predominantemente alaranjada, podendo ter manchas escuras no dorso do tórax e abdômen. Cabeça distintamente mais larga que o tórax e mais larga que alta; abdômen estreito e alongado.',
    nestEntranceNotes:
      'Abertura em fenda vertical feita de cerúmen enrijecido, sempre vigiada por fileira de sentinelas.',
    pages: '38-39',
    fieldAlert: {
      type: 'caustic',
      title: 'Alerta de Resgate — Secreção Cáustica (Queimaduras)',
      message:
        'Libera forte cheiro adocicado/de perfume ao atacar e aplica secreção mandibular cáustica capaz de causar queimaduras na pele e irritação ocular severa. Manejo restrito a equipes treinadas com EPI completo.',
    },
  },
  {
    id: 'abelha_necrofaga',
    popularName: 'Abelha-Necrófaga',
    scientificName: 'Trigona hypogea (Silvestri, 1902)',
    group: 'trigona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '5–6 mm',
    recommendedBoxModel: 'Conservação Silvestre (Não destinada à meliponicultura de mel)',
    honeyYieldPerYear: 'Não produz mel floral (Necrófaga)',
    aggressiveness: 'Ativa',
    difficulty: 'Avançada',
    description:
      'Espécie fascinante e única na biologia das abelhas: não coleta pólen floral, alimentando-se dos tecidos e fluidos de animais mortos, que converte em pasta proteica armazenada nos potes do ninho. Mede 5–6 mm e é predominantemente preta.',
    honeyMoistureRange: 'Não aplicável (Reserva proteica)',
    avatarBg: 'bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-200 border-stone-400 dark:border-stone-600',
    region: 'Norte, Centro-Oeste, Nordeste e Sudeste (PA, AM, RO, AC, AP, MT, GO, TO, MA, BA, MG, SP)',
    biome: 'Amazônia, Cerrado e Mata Atlântica',
    nestingType: 'Ocos em troncos e raízes de árvores',
    swarmingPeriod: 'Setembro a Fevereiro',
    flightRange: '1.000m a 1.800m',
    morphologyNotes:
      'Operárias medindo cerca de 5–6 mm de comprimento, corpo predominantemente preto brilhante com mandíbulas fortemente dentadas (adaptadas para cortar tecido animal) e corbículas reduzidas.',
    nestEntranceNotes:
      'Tubo circular e amplo feito de cerúmen endurecido de coloração preta, eventualmente ornamentado com resinas coloridas.',
    pages: '40-41',
    fieldAlert: {
      type: 'necrophagous',
      title: 'Hábito Necrófago — Imprópria para Consumo Humano',
      message:
        'Trigona hypogea é uma abelha necrófaga obrigatória que utiliza proteínas de carcaças animais em vez de pólen. Seus estoques de alimento NÃO devem ser consumidos por humanos; a espécie tem papel ecológico essencial na ciclagem de nutrientes da floresta.',
    },
  },
  {
    id: 'bora_mansa_laranja',
    popularName: 'Borá-Mansa-Laranja',
    scientificName: 'Trigona williana (Friese, 1900)',
    group: 'trigona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~9 mm',
    recommendedBoxModel: 'INPA (18x18 ou 20x20 cm interno)',
    honeyYieldPerYear: '1.0 a 2.5 Litros/ano',
    aggressiveness: 'Mansa',
    difficulty: 'Média',
    description:
      'Abelha de porte médio-grande (~9 mm) da Amazônia, facilmente notada pela bela coloração predominantemente alaranjada (levemente escurecida no abdômen) e pelo tubo de entrada ornamentado com resinas coloridas.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-orange-100 dark:bg-orange-950/60 text-orange-900 dark:text-orange-300 border-orange-300 dark:border-orange-700',
    region: 'Norte e Centro-Oeste (PA, AM, AC, RO, AP, RR, MT, MA)',
    biome: 'Amazônia',
    nestingType: 'Ocos de árvores em florestas tropicais',
    swarmingPeriod: 'Agosto a Dezembro',
    flightRange: '1.200m a 2.000m',
    morphologyNotes:
      'Abelhas de tamanho médio-grande medindo cerca de 9 mm de comprimento. Coloração predominantemente alaranjada, tornando-se ligeiramente escurecida no abdômen.',
    nestEntranceNotes:
      'Tubo feito de barro e resinas, caracteristicamente ornamentado com resinas coloridas.',
    pages: '42-43',
  },
  {
    id: 'olho_de_vidro',
    popularName: 'Abelha-Olho-de-Vidro',
    scientificName: 'Trigona pallens (Fabricius, 1798)',
    group: 'trigona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~7 mm',
    recommendedBoxModel: 'INPA (16x16 cm interno)',
    honeyYieldPerYear: '0.8 a 1.5 Litros/ano',
    aggressiveness: 'Mansa',
    difficulty: 'Média',
    description:
      'Abelha amazônica (~7 mm) de corpo predominantemente alaranjado e olhos verdes marcantes. Constrói uma das entradas mais ornamentadas das abelhas sem ferrão, decorada com resinas e fragmentos florais coloridos.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
    region: 'Norte, Centro-Oeste e Nordeste (PA, AM, AC, RO, AP, RR, MT, MA, TO, CE)',
    biome: 'Amazônia e Cerrado',
    nestingType: 'Ocos em árvores e cavidades naturais de troncos',
    swarmingPeriod: 'Agosto a Janeiro',
    flightRange: '900m a 1.500m',
    morphologyNotes:
      'Operárias medindo cerca de 7 mm de comprimento. Corpo de coloração predominantemente alaranjada com olhos verdes translúcidos muito chamativos.',
    nestEntranceNotes:
      'Halo ou tubo de cerúmen caprichosamente ornamentado com resinas e partes florais de diversas cores diferentes.',
    pages: '44-45',
  },
  {
    id: 'mumbuca_femorata',
    popularName: 'Mumbuca (Amazônica)',
    scientificName: 'Cephalotrigona femorata (Smith, 1854)',
    group: 'trigona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~9 mm',
    recommendedBoxModel: 'INPA (20x20 cm interno)',
    honeyYieldPerYear: '2.0 a 4.0 Litros/ano',
    aggressiveness: 'Mansa',
    difficulty: 'Média',
    description:
      'Parente amazônica da Mumbuca-preta (C. capitata), robusta (~9 mm), com cabeça mais larga que o tórax, manchas amarelas laterais no tórax e abdômen variando entre âmbar e marrom-escuro. Pode abrigar operárias claras e escuras na mesma colônia.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-700',
    region: 'Norte e Centro-Oeste (PA, AM, AC, RO, AP, RR, MT, MA)',
    biome: 'Amazônia',
    nestingType: 'Ocos amplos em árvores de grande porte',
    swarmingPeriod: 'Julho a Dezembro',
    flightRange: '1.500m a 2.500m',
    morphologyNotes:
      'Abelhas robustas com cerca de 9 mm de comprimento. Cabeça mais larga que o tórax. Cabeça e tórax pretos com manchas amarelas nas laterais do tórax; abdômen e pernas variando entre âmbar e marrom-escuro. Pode haver operárias claras e escuras (como C. capitata) na mesma colônia.',
    nestEntranceNotes:
      'Pequeno orifício delimitado com resinas, normalmente apresentando uma "rampa" de pouso logo abaixo do orifício de entrada e saída.',
    pages: '46-47',
    similarSpeciesDiff: {
      compareWith: 'Mombuca / Mumbuca-Preta (Cephalotrigona capitata)',
      description: 'Compartilham o porte (~9 mm), a cabeça larga e a entrada em rampa, mas diferem na coloração típica.',
      keyPoints: [
        'C. femorata: manchas amarelas nas laterais do tórax e abdômen frequentemente âmbar a marrom-escuro.',
        'C. capitata: coloração predominantemente preta ou marrom-escura uniforme (embora possa apresentar formas claras).',
      ],
    },
  },
  {
    id: 'canudo_amarela',
    popularName: 'Abelha-Canudo-Amarela',
    scientificName: 'Scaptotrigona xanthotricha (Moure, 1950)',
    group: 'trigona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '6–7 mm',
    recommendedBoxModel: 'INPA (18x18 cm interno)',
    honeyYieldPerYear: '2.0 a 4.5 Litros/ano',
    aggressiveness: 'Defensiva',
    difficulty: 'Média',
    description:
      'Scaptotrigona de coloração amarela com castanho (6–7 mm) e entrada em longo canudo de cerúmen bege-claro que envelhece acinzentado e abre-se em corneta. Ao se defender, exala odor de coco típico do gênero.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-yellow-100 dark:bg-yellow-950/60 text-yellow-900 dark:text-yellow-300 border-yellow-400 dark:border-yellow-700',
    region: 'Norte, Nordeste, Sudeste e Sul (PA, BA, ES, RJ, MG, SP, PR, SC, MT, GO)',
    biome: 'Amazônia e Mata Atlântica',
    nestingType: 'Ocos de árvores vivas',
    swarmingPeriod: 'Setembro a Fevereiro',
    flightRange: '1.000m a 1.800m',
    morphologyNotes:
      'Abelhas medindo cerca de 6–7 mm de comprimento, com coloração predominantemente amarela combinada com tons castanhos. Ao atacar, liberam aroma característico que lembra coco.',
    nestEntranceNotes:
      'Tubo ou canudo de cerúmen bege-claro quando novo; quando envelhecido, assume tonalidade acinzentada na base, alonga-se e abre-se na ponta como uma corneta.',
    pages: '50-51',
    similarSpeciesDiff: {
      compareWith: 'Abelha-Canudo-Preta (Scaptotrigona postica)',
      description: 'Ambas constroem canudos de cerúmen e exalam cheiro de coco ao defender o ninho, mas diferem na cor da abelha e do tubo.',
      keyPoints: [
        'S. xanthotricha: coloração amarela/castanha e tubo bege-claro (acinzentado quando velho).',
        'S. postica: castanho-escura com pelos beges no tórax e faixas no abdômen; tubo bege mais escuro.',
      ],
    },
  },
  {
    id: 'canudo_preta',
    popularName: 'Abelha-Canudo-Preta / Mandaguari-Preta',
    scientificName: 'Scaptotrigona postica (Latreille, 1807)',
    group: 'trigona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~6 mm',
    recommendedBoxModel: 'INPA (18x18 ou 20x20 cm interno)',
    honeyYieldPerYear: '2.5 a 5.0 Litros/ano',
    aggressiveness: 'Defensiva',
    difficulty: 'Média',
    description:
      'Uma das Scaptotrigona mais produtivas do Brasil (~6 mm), de cor castanho-escura com pelos beges nas laterais do tórax e faixas abdominais. Colônias populosas, excelente produção de mel e própolis, liberando aroma de coco quando provocadas.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-100 border-stone-400 dark:border-stone-600',
    region: 'Norte, Nordeste, Centro-Oeste e Sudeste (PA, MA, TO, PI, CE, BA, MT, GO, MS, MG, SP)',
    biome: 'Amazônia, Cerrado e Mata Atlântica',
    nestingType: 'Ocos de árvores em florestas e matas ciliares',
    swarmingPeriod: 'Agosto a Fevereiro',
    flightRange: '1.200m a 2.000m',
    morphologyNotes:
      'Operárias medindo cerca de 6 mm de comprimento. Coloração predominantemente castanho-escura com pelos beges nas laterais do tórax e formando faixas sutis no abdômen. Exala odor de coco ao atacar.',
    nestEntranceNotes:
      'Tubo ou canudo de cerúmen de coloração bege, ligeiramente mais escuro que o de S. xanthotricha.',
    pages: '54-55',
  },
  {
    id: 'abelha_piranha',
    popularName: 'Abelha-Piranha / Corta-Cabelos',
    scientificName: 'Ptilotrigona lurida (Smith, 1854)',
    group: 'trigona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~8 mm',
    recommendedBoxModel: 'Resgate & Conservação (Alto comportamento defensivo)',
    honeyYieldPerYear: '1.0 a 2.0 Litros/ano (Uso silvestre)',
    aggressiveness: 'Defensiva',
    difficulty: 'Avançada',
    description:
      'Espécie amazônica (~8 mm) de corpo amarelo com dorso da cabeça e do tórax pretos. Conhecida como abelha-piranha ou corta-cabelos pela defesa vigorosa das operárias ao redor do ninho.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-rose-100 dark:bg-rose-950/60 text-rose-900 dark:text-rose-300 border-rose-300 dark:border-rose-700',
    region: 'Norte e Centro-Oeste (PA, AM, AC, RO, AP, RR, MT, MA)',
    biome: 'Amazônia',
    nestingType: 'Ocos de árvores vivas em mata amazônica',
    swarmingPeriod: 'Agosto a Dezembro',
    flightRange: '1.200m a 2.000m',
    morphologyNotes:
      'Abelhas medindo cerca de 8 mm de comprimento. Coloração predominantemente amarela, apresentando apenas a região dorsal da cabeça e do tórax em cor preta.',
    nestEntranceNotes:
      'Tubo curto, circular ou oval, formado de barro com resinas de coloração preta. Entradas mais antigas costumam ser ornamentadas com estrias de resina.',
    pages: '56-57',
    fieldAlert: {
      type: 'defensive',
      title: 'Comportamento Defensivo Intenso (Corta-Cabelos)',
      message:
        'Durante aproximação ou resgate, as operárias avançam em massa, enroscando-se e mordiscando cabelos, sobrancelhas e pele. Recomenda-se véu de proteção em manejos de campo.',
    },
  },
  {
    id: 'cupira_gregaria',
    popularName: 'Cupira (Ocos e Cupinzeiros)',
    scientificName: 'Partamona gregaria (Pedro & Camargo, 2003)',
    group: 'trigona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~7 mm',
    recommendedBoxModel: 'Resgate & Conservação (Ninho em oco ou cupinzeiro)',
    honeyYieldPerYear: '0.5 a 1.2 Litros/ano',
    aggressiveness: 'Defensiva',
    difficulty: 'Avançada',
    description:
      'Partamona amazônica (~7 mm) de coloração preta ou castanho-escura, notável pela entrada muito ornamentada de barro e resina em forma de concha/funil. Nidifica em ocos de árvores e também em cupinzeiros.',
    honeyMoistureRange: '25% - 30%',
    avatarBg: 'bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-200 border-stone-400 dark:border-stone-600',
    region: 'Norte e Meio-Norte (PA, AM, MA, TO, MT)',
    biome: 'Amazônia',
    nestingType: 'Ocos de árvores e cupinzeiros arbóreos',
    swarmingPeriod: 'Agosto a Dezembro',
    flightRange: '1.000m a 1.600m',
    morphologyNotes:
      'Operárias medindo cerca de 7 mm de comprimento, com coloração predominantemente preta ou castanho-escura e pernas posteriores com corbículas amplas em forma de colher (típicas de Partamona).',
    nestEntranceNotes:
      'Projeção de barro e resinas bastante ornamentada nas bordas e na parte superior, funcionando como área de pouso coletivo para as forrageiras.',
    pages: '58-59',
  },
  {
    id: 'jatai_negra',
    popularName: 'Jataí-Negra',
    scientificName: 'Scaura longula (Lepeletier, 1836)',
    group: 'plebeia',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~5 mm',
    recommendedBoxModel: 'INPA (12x12 cm interno)',
    honeyYieldPerYear: '0.3 a 0.8 Litros/ano',
    aggressiveness: 'Muito Mansa',
    difficulty: 'Média',
    description:
      'Pequena abelha silvestre (~5 mm) extremamente dócil de coloração marrom-escura ou preta, com tubo de entrada feito de cerúmen marrom. Coleta pólen diretamente sobre superfícies foliares e flores pequenas.',
    honeyMoistureRange: '23% - 27%',
    avatarBg: 'bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-200 border-stone-400 dark:border-stone-600',
    region: 'Norte, Centro-Oeste, Nordeste e Sudeste (PA, AM, AC, RO, MT, GO, TO, MA, BA, MG, SP)',
    biome: 'Amazônia, Cerrado e Mata Atlântica',
    nestingType: 'Ocos estreitos de árvores e cupinzeiros abandonados',
    swarmingPeriod: 'Setembro a Fevereiro',
    flightRange: '400m a 800m',
    morphologyNotes:
      'Operárias medindo cerca de 5 mm de comprimento, com coloração predominantemente marrom-escura ou preta e basitarsos posteriores dilatados característicos do gênero Scaura.',
    nestEntranceNotes:
      'Entrada formada por um tubo de cerúmen marrom projetado na casca da árvore.',
    pages: '60-61',
  },
  {
    id: 'irai_punctata',
    popularName: 'Iraí-da-Amazônia',
    scientificName: 'Nannotrigona punctata (Smith, 1854)',
    group: 'plebeia',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~5 mm',
    recommendedBoxModel: 'INPA (12x12 ou 14x14 cm interno)',
    honeyYieldPerYear: '0.5 a 1.0 Litro/ano',
    aggressiveness: 'Muito Mansa',
    difficulty: 'Fácil',
    description:
      'Parente amazônica da Iraí (N. testaceicornis), muito mansa (~5 mm), castanho-escura/preta com manchas amarelas no dorso do tórax. Famosa pelo tubo largo de cerúmen marrom cercado por anel denso de sentinelas.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
    region: 'Norte e Meio-Norte (PA, AM, AP, MA, TO, MT)',
    biome: 'Amazônia',
    nestingType: 'Ocos de árvores e cavidades naturais',
    swarmingPeriod: 'Agosto a Janeiro',
    flightRange: '500m a 900m',
    morphologyNotes:
      'Operárias medindo cerca de 5 mm de comprimento. Coloração predominantemente castanho-escura ou preta, com manchas amarelas no dorso do tórax e pontuação forte no tegumento.',
    nestEntranceNotes:
      'Tubo largo de cerúmen marrom, caracteristicamente margeado por muitas abelhas sentinelas voltadas para o exterior.',
    pages: '62-63',
  },
  {
    id: 'marmelada_longipes',
    popularName: 'Marmelada (Amazônica)',
    scientificName: 'Frieseomelitta longipes (Smith, 1854)',
    group: 'trigona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~6 mm',
    recommendedBoxModel: 'INPA (14x14 ou 15x15 cm interno) ou Horizontal',
    honeyYieldPerYear: '0.8 a 1.8 Litros/ano',
    aggressiveness: 'Muito Mansa',
    difficulty: 'Fácil',
    description:
      'Marmelada dócil da Amazônia Oriental (~6 mm), amarelada com tíbias traseiras alongadas. Constrói uma entrada escultural em forma de cone feito de bolotas de resina translúcida, lembrando um "vulcão de açúcar cristal".',
    honeyMoistureRange: '22% - 26%',
    avatarBg: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700',
    region: 'Norte e Meio-Norte (PA, MA, TO, AP, MT)',
    biome: 'Amazônia Oriental e Cerrado',
    nestingType: 'Ocos em árvores e galhos secos',
    swarmingPeriod: 'Julho a Dezembro',
    flightRange: '700m a 1.200m',
    morphologyNotes:
      'Operárias medindo cerca de 6 mm de comprimento. Coloração predominantemente amarelada e tíbias traseiras distintamente alongadas.',
    nestEntranceNotes:
      'Cone característico formado por bolotas de resinas vegetais, lembrando um vulcão de açúcar cristal; transparência e cor das resinas variam conforme a flora local.',
    pages: '64-65',
  },
  {
    id: 'moca_branca',
    popularName: 'Marmelada / Moça-Branca',
    scientificName: 'Frieseomelitta flavicornis (Fabricius, 1798)',
    group: 'trigona',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~6 mm',
    recommendedBoxModel: 'INPA (14x14 ou 15x15 cm interno)',
    honeyYieldPerYear: '0.8 a 1.5 Litros/ano',
    aggressiveness: 'Muito Mansa',
    difficulty: 'Fácil',
    description:
      'Marmelada amazônica (~6 mm) de corpo castanho-avermelhado, abdômen e pernas alongados. Recebe o nome popular "moça-branca" porque as operárias jovens (que ainda não saem para voar) possuem abdômen esbranquiçado.',
    honeyMoistureRange: '22% - 26%',
    avatarBg: 'bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700',
    region: 'Norte (PA, AM, AP, RR, RO, MT, MA)',
    biome: 'Amazônia',
    nestingType: 'Ocos de árvores em florestas tropicais',
    swarmingPeriod: 'Agosto a Dezembro',
    flightRange: '700m a 1.200m',
    morphologyNotes:
      'Operárias medindo cerca de 6 mm de comprimento, com abdômen e pernas alongados e coloração predominantemente castanho-avermelhada. Abelhas jovens apresentam abdômen esbranquiçado ("moça-branca").',
    nestEntranceNotes:
      'Delimitação discreta construída em resina escura ao redor da abertura no tronco.',
    pages: '66-67',
  },
  {
    id: 'abelha_mosquito_alvarengai',
    popularName: 'Abelha-Mosquito (P. alvarengai)',
    scientificName: 'Plebeia alvarengai Moure, 1994',
    group: 'plebeia',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~4 mm',
    recommendedBoxModel: 'INPA Mirim (10x10 ou 12x12 cm interno)',
    honeyYieldPerYear: '0.2 a 0.5 Litros/ano',
    aggressiveness: 'Muito Mansa',
    difficulty: 'Média',
    description:
      'Pequena Plebeia amazônica (~4 mm) de coloração amarela e preta, extremamente dócil. Diferencia-se pela entrada singular formada por múltiplos orifícios circulares escavados em placa de resina escura.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
    region: 'Norte e Centro-Oeste (PA, AM, RO, MT, TO)',
    biome: 'Amazônia',
    nestingType: 'Ocos estreitos em árvores e galhos',
    swarmingPeriod: 'Agosto a Janeiro',
    flightRange: '300m a 600m',
    morphologyNotes:
      'Operárias medindo cerca de 4 mm de comprimento, com coloração predominantemente amarela e preta.',
    nestEntranceNotes:
      'Entrada formada por orifícios circulares feitos em resina escura; a quantidade de orifícios pode variar de uma colônia para outra.',
    pages: '70-71',
  },
  {
    id: 'abelha_mosquito_minima',
    popularName: 'Abelha-Mosquito / Mirim-Mínima',
    scientificName: 'Plebeia minima (Gribodo, 1893)',
    group: 'plebeia',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~3 mm',
    recommendedBoxModel: 'INPA Mini (10x10 cm interno)',
    honeyYieldPerYear: '0.1 a 0.3 Litros/ano (Ornamental / Polinização)',
    aggressiveness: 'Muito Mansa',
    difficulty: 'Média',
    description:
      'Microabelha amazônica de apenas 3 mm, muito mansa, castanho-escura e amarela. Constrói um pequeno e delicado tubo de entrada de cera branca em cavidades de árvores e galhos.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
    region: 'Norte e Centro-Oeste (PA, AM, AC, RO, AP, RR, MT, MA)',
    biome: 'Amazônia',
    nestingType: 'Pequenos ocos de árvores e fendas em madeira',
    swarmingPeriod: 'Setembro a Fevereiro',
    flightRange: '250m a 500m',
    morphologyNotes:
      'Operárias minúsculas medindo cerca de 3 mm de comprimento, com coloração predominantemente castanho-escura e amarela.',
    nestEntranceNotes:
      'Pequeno tubo de entrada confeccionado em cera branca bem destacada sobre a casca escura.',
    pages: '72-73',
  },
  {
    id: 'abelha_mosquito_nataliae',
    popularName: 'Abelha-Mosquito (T. nataliae)',
    scientificName: 'Trigonisca nataliae (Moure, 1950)',
    group: 'plebeia',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~3 mm',
    recommendedBoxModel: 'INPA Mini (10x10 cm interno — Conservação)',
    honeyYieldPerYear: '0.1 a 0.2 Litros/ano (Polinização silvestre)',
    aggressiveness: 'Muito Mansa',
    difficulty: 'Avançada',
    description:
      'Microabelha (~3 mm) de aparência acinzentada a olho nu; sob lente de aumento revela tegumento enegrecido salpicado de pontos brancos formados pela pilosidade. Deposita diversas gotículas de resina ao redor da abertura do ninho.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-teal-100 dark:bg-teal-950/60 text-teal-900 dark:text-teal-300 border-teal-300 dark:border-teal-700',
    region: 'Norte e Centro-Oeste (PA, AM, RO, MT, TO, MA)',
    biome: 'Amazônia e Cerrado',
    nestingType: 'Pequenas cavidades e galerias de besouros em árvores',
    swarmingPeriod: 'Setembro a Fevereiro',
    flightRange: '200m a 450m',
    morphologyNotes:
      'Operárias medindo cerca de 3 mm de comprimento. Corpo de coloração acinzentada a olho nu; com visão aumentada, mostra-se enegrecido com pontos brancos devido ao tipo de pilosidade.',
    nestEntranceNotes:
      'Caracterizada por diversas gotículas de resina pegajosa aderidas ao redor da abertura da cavidade (barreira contra formigas).',
    pages: '74-75',
  },
  {
    id: 'abelha_formiga',
    popularName: 'Abelha-Formiga',
    scientificName: 'Celetrigona longicornis (Friese, 1903)',
    group: 'plebeia',
    nestingCategory: 'oco_arvore',
    bodySizeMm: '~4 mm',
    recommendedBoxModel: 'INPA Mini (10x10 cm interno — Resgate/Conservação)',
    honeyYieldPerYear: '0.1 a 0.3 Litros/ano (Polinização silvestre)',
    aggressiveness: 'Muito Mansa',
    difficulty: 'Avançada',
    description:
      'Pequena abelha preta (~4 mm) esguia e de antenas longas, lembrando uma formiga alada. Diferente da maioria das ASF, não constrói estrutura de entrada — utiliza diretamente a abertura natural da cavidade.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-200 border-stone-400 dark:border-stone-600',
    region: 'Norte, Centro-Oeste e Nordeste (PA, AM, AC, RO, MT, GO, TO, MA)',
    biome: 'Amazônia e Cerrado',
    nestingType: 'Cavidades naturais estreitas em troncos e galhos',
    swarmingPeriod: 'Setembro a Janeiro',
    flightRange: '300m a 600m',
    morphologyNotes:
      'Operárias medindo cerca de 4 mm de comprimento, corpo esguio predominantemente preto com antenas proporcionalmente longas.',
    nestEntranceNotes:
      'Esta espécie não constrói tubo nem estrutura externa de entrada, utilizando diretamente a abertura natural da cavidade no tronco.',
    pages: '76-77',
  },

  // =========================================================================
  // C. CONSTROEM NINHO EXTERNO (2 novas espécies)
  // =========================================================================
  {
    id: 'irapua_vermelha',
    popularName: 'Irapuá-Vermelha',
    scientificName: 'Trigona dallatorreana (Friese, 1900)',
    group: 'trigona',
    nestingCategory: 'ninho_externo',
    bodySizeMm: '~8 mm',
    recommendedBoxModel: 'Ninho Externo (Não se adapta a caixas racionais fechadas)',
    honeyYieldPerYear: 'Não indicada para criação (Ninho aéreo)',
    aggressiveness: 'Defensiva',
    difficulty: 'Avançada',
    description:
      'Espécie amazônica (~8 mm) de coloração avermelhada (abdômen mais escurecido) que constrói ninhos externos aéreos feitos de fibras de celulose, muito semelhantes a um vespeiro (marimbondo).',
    honeyMoistureRange: '25% - 30%',
    avatarBg: 'bg-orange-100 dark:bg-orange-950/60 text-orange-900 dark:text-orange-300 border-orange-400 dark:border-orange-700',
    region: 'Norte e Centro-Oeste (PA, AM, AC, RO, AP, MT, MA)',
    biome: 'Amazônia',
    nestingType: 'Ninho externo aéreo em galhos, feito de fibras de celulose (aspecto de vespeiro)',
    swarmingPeriod: 'Agosto a Dezembro',
    flightRange: '1.200m a 2.000m',
    morphologyNotes:
      'Operárias medindo cerca de 8 mm de comprimento, com corpo de coloração avermelhada (ferrugínea), podendo apresentar abdômen mais escurecido e olhos esverdeados.',
    nestEntranceNotes:
      'Constrói ninho externo inteiro com fibras de celulose lembrando um vespeiro, com ampla abertura lateral guardada por numerosas operárias.',
    pages: '82-83',
    fieldAlert: {
      type: 'defensive',
      title: 'Ninho Externo — Resgate por Translocação',
      message:
        'Por construir ninho externo aéreo de celulose, não se adapta a caixas INPA convencionais. Em áreas de supressão vegetal, recomenda-se a translocação cuidadosa do ninho íntegro para árvore receptora sombreada.',
    },
  },
  {
    id: 'irapua_amazonensis',
    popularName: 'Irapuá-da-Amazônia / Xupé',
    scientificName: 'Trigona amazonensis (Ducke, 1916)',
    group: 'trigona',
    nestingCategory: 'ninho_externo',
    bodySizeMm: '~8 mm',
    recommendedBoxModel: 'Ninho Externo (Translocação florestal)',
    honeyYieldPerYear: 'Não indicada para produção de mel',
    aggressiveness: 'Defensiva',
    difficulty: 'Avançada',
    description:
      'Trigona preta (~8 mm) muito comum na Amazônia que constrói grandes ninhos externos aderidos a troncos altos, misturando fibras vegetais, barro e resinas até adquirirem aspecto de um cupinzeiro arbóreo.',
    honeyMoistureRange: '25% - 30%',
    avatarBg: 'bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-100 border-stone-400 dark:border-stone-600',
    region: 'Norte e Centro-Oeste (PA, AM, AC, RO, AP, RR, MT, TO, MA)',
    biome: 'Amazônia',
    nestingType: 'Ninho externo volumoso aderido ao tronco de árvores (aspecto de cupinzeiro)',
    swarmingPeriod: 'Agosto a Dezembro',
    flightRange: '1.200m a 2.200m',
    morphologyNotes:
      'Operárias medindo cerca de 8 mm de comprimento, com coloração predominantemente preta brilhante.',
    nestEntranceNotes:
      'Ninho externo construído com fibras vegetais, barro, resinas e outros materiais, fortemente aderido ao tronco das árvores lembrando um cupinzeiro.',
    pages: '84-85',
    fieldAlert: {
      type: 'defensive',
      title: 'Espécie Defensiva de Ninho Externo',
      message:
        'Colônias muito populosas que defendem vigorosamente o ninho enroscando-se nos cabelos. Assim como a Irapuá comum, pode visitar fontes orgânicas não florais, não sendo recomendada para colheita de mel.',
    },
  },

  // =========================================================================
  // D. NIDIFICAM EM CUPINZEIROS ARBÓREOS (5 novas espécies)
  // =========================================================================
  {
    id: 'mosquito_cupira',
    popularName: 'Mosquito-Cupira',
    scientificName: 'Aparatrigona impunctata (Ducke, 1916)',
    group: 'plebeia',
    nestingCategory: 'cupinzeiro',
    bodySizeMm: '~5 mm',
    recommendedBoxModel: 'Resgate em Cupinzeiro / Conservação',
    honeyYieldPerYear: '0.2 a 0.5 Litros/ano (Silvestre)',
    aggressiveness: 'Mansa',
    difficulty: 'Avançada',
    description:
      'Pequena abelha (~5 mm) de coloração preto-acinzentada que nidifica associada a cupinzeiros arbóreos ativos na Amazônia. A entrada é apenas um pequeno orifício discreto delimitado com cerúmen na parede do cupinzeiro.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-200 border-stone-400 dark:border-stone-600',
    region: 'Norte e Centro-Oeste (PA, AM, AC, RO, AP, RR, MT, MA)',
    biome: 'Amazônia',
    nestingType: 'Cupinzeiros arbóreos (nidificação obrigatória/associada)',
    swarmingPeriod: 'Agosto a Dezembro',
    flightRange: '400m a 800m',
    morphologyNotes:
      'Operárias medindo cerca de 5 mm de comprimento, com coloração predominantemente preto-acinzentada e tegumento quase liso.',
    nestEntranceNotes:
      'Apenas um pequeno orifício discreto delimitado com cerúmen diretamente na parede do cupinzeiro em que nidifica.',
    pages: '88-89',
  },
  {
    id: 'cupira_ailyae',
    popularName: 'Cupira-Preta (P. ailyae)',
    scientificName: 'Partamona ailyae (Camargo, 1980)',
    group: 'trigona',
    nestingCategory: 'cupinzeiro',
    bodySizeMm: '6–7 mm',
    recommendedBoxModel: 'Translocação do Cupinzeiro (Não indicada para caixa INPA)',
    honeyYieldPerYear: '0.5 a 1.0 Litro/ano (Uso silvestre)',
    aggressiveness: 'Defensiva',
    difficulty: 'Avançada',
    description:
      'Espécie típica de cupinzeiros arbóreos na Amazônia e Cerrado (6–7 mm), totalmente preta, que modela uma abertura ampla e ornamentada em barro e resinas na face do cupinzeiro.',
    honeyMoistureRange: '25% - 30%',
    avatarBg: 'bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-100 border-stone-400 dark:border-stone-600',
    region: 'Norte, Centro-Oeste e Nordeste (PA, AM, RO, AC, MT, GO, TO, MA, BA)',
    biome: 'Amazônia e Cerrado',
    nestingType: 'Cupinzeiros arbóreos ativos',
    swarmingPeriod: 'Agosto a Janeiro',
    flightRange: '1.000m a 1.600m',
    morphologyNotes:
      'Operárias medindo cerca de 6–7 mm de comprimento, com coloração predominantemente preta intensa.',
    nestEntranceNotes:
      'Entrada construída com barro e resinas formando uma abertura ampla e ornamentada (em forma de boca/concha) sobre o cupinzeiro.',
    pages: '90-91',
  },
  {
    id: 'cupira_amarela_vicina',
    popularName: 'Cupira-Amarela (P. vicina)',
    scientificName: 'Partamona vicina (Camargo, 1980)',
    group: 'trigona',
    nestingCategory: 'cupinzeiro',
    bodySizeMm: '6–7 mm',
    recommendedBoxModel: 'Translocação do Cupinzeiro (Conservação)',
    honeyYieldPerYear: '0.5 a 1.0 Litro/ano (Uso silvestre)',
    aggressiveness: 'Defensiva',
    difficulty: 'Avançada',
    description:
      'Bela Partamona de cupinzeiros arbóreos (6–7 mm), facilmente notada pelo corpo predominantemente amarelo e olhos verdes brilhantes. Constrói abertura ampla e ornamentada de barro e resinas.',
    honeyMoistureRange: '25% - 30%',
    avatarBg: 'bg-yellow-100 dark:bg-yellow-950/60 text-yellow-900 dark:text-yellow-300 border-yellow-400 dark:border-yellow-700',
    region: 'Norte e Centro-Oeste (PA, AM, AC, RO, AP, RR, MT, TO, MA)',
    biome: 'Amazônia',
    nestingType: 'Cupinzeiros arbóreos',
    swarmingPeriod: 'Agosto a Dezembro',
    flightRange: '1.000m a 1.600m',
    morphologyNotes:
      'Operárias medindo cerca de 6–7 mm de comprimento, com coloração predominantemente amarela e olhos verdes.',
    nestEntranceNotes:
      'Construída com barro e resinas sobre o cupinzeiro, formando abertura ampla e ornamentada.',
    pages: '92-93',
    similarSpeciesDiff: {
      compareWith: 'Cupira-Amarela (Trigona chanchamayoensis)',
      description: 'Ambas nidificam em cupinzeiros, têm olhos verdes e entradas semelhantes, diferindo nas marcas do tórax e no gênero.',
      keyPoints: [
        'Partamona vicina: 6–7 mm, corpo amarelo uniforme sem manchas pretas destacadas no dorso do tórax; tíbia posterior em formato de colher.',
        'Trigona chanchamayoensis: ~6 mm, amarela com manchas pretas bem evidentes no dorso do tórax.',
      ],
    },
  },
  {
    id: 'jatai_negra_cupira',
    popularName: 'Jataí-Negra-Cupira',
    scientificName: 'Scaura latitarsis (Friese, 1900)',
    group: 'plebeia',
    nestingCategory: 'cupinzeiro',
    bodySizeMm: '~4 mm',
    recommendedBoxModel: 'Conservação em Cupinzeiro (Translocação)',
    honeyYieldPerYear: '0.2 a 0.5 Litros/ano',
    aggressiveness: 'Muito Mansa',
    difficulty: 'Avançada',
    description:
      'Pequena abelha preta (~4 mm) extremamente dócil que nidifica no interior de cupinzeiros arbóreos. Reconhecida pelo contraste chamativo de seu tubo de entrada feito de cera branca, que pode ficar bem comprido.',
    honeyMoistureRange: '23% - 27%',
    avatarBg: 'bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-200 border-stone-400 dark:border-stone-600',
    region: 'Norte, Centro-Oeste, Nordeste e Sudeste (PA, AM, AC, RO, AP, MT, GO, TO, MA, BA, MG, SP)',
    biome: 'Amazônia, Cerrado e Mata Atlântica',
    nestingType: 'Cupinzeiros arbóreos ativos (gênero Nasutitermes)',
    swarmingPeriod: 'Agosto a Janeiro',
    flightRange: '400m a 700m',
    morphologyNotes:
      'Operárias medindo cerca de 4 mm de comprimento, com coloração predominantemente preta e basitarsos posteriores alargados.',
    nestEntranceNotes:
      'Tubo de entrada confeccionado em cera branca bem visível sobre o cupinzeiro escuro, podendo atingir comprimento longo.',
    pages: '94-95',
  },
  {
    id: 'cupira_amarela_chanchamayoensis',
    popularName: 'Cupira-Amarela (T. chanchamayoensis)',
    scientificName: 'Trigona chanchamayoensis (Schwarz, 1948)',
    group: 'trigona',
    nestingCategory: 'cupinzeiro',
    bodySizeMm: '~6 mm',
    recommendedBoxModel: 'Translocação do Cupinzeiro (Conservação)',
    honeyYieldPerYear: '0.5 a 1.0 Litro/ano (Silvestre)',
    aggressiveness: 'Ativa',
    difficulty: 'Avançada',
    description:
      'Abelha de cupinzeiros arbóreos (~6 mm) de coloração predominantemente amarela com manchas pretas no dorso do tórax e olhos verdes. Constrói entrada ampla e ornamentada com barro e resinas.',
    honeyMoistureRange: '24% - 28%',
    avatarBg: 'bg-yellow-100 dark:bg-yellow-950/60 text-yellow-900 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700',
    region: 'Norte e Centro-Oeste (PA, AM, AC, RO, MT, GO, TO, MA)',
    biome: 'Amazônia e Cerrado',
    nestingType: 'Cupinzeiros arbóreos',
    swarmingPeriod: 'Agosto a Dezembro',
    flightRange: '800m a 1.400m',
    morphologyNotes:
      'Operárias medindo cerca de 6 mm de comprimento. Coloração predominantemente amarela com manchas pretas no dorso do tórax e olhos verdes.',
    nestEntranceNotes:
      'Entrada construída com barro e resinas no cupinzeiro, formando abertura ampla e ornamentada.',
    pages: '96-97',
  },
];

export const ITV_BEE_SPECIES: BeeSpecies[] = ITV_SEEDS.map(buildItvSpecies);
