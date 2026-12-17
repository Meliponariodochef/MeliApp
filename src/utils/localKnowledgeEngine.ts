import { findMatchingRaizerPlants } from '../data/raizerFloraData';
import { COMPREHENSIVE_BEE_SPECIES } from '../data/beeSpeciesCatalog';

export interface LocalFloraResearchResult {
  text: string;
  sources: Array<{ title: string; uri: string }>;
  webSearchQueries: string[];
  query: string;
  searchType?: string;
}

/**
 * Built-in zero-cost Meliponiculture Expert Knowledge Engine (runs 100% locally in the browser).
 */
export function generateLocalAdvisorResponse(prompt: string, hiveContext?: any): string {
  const query = prompt.toLowerCase();
  const species = hiveContext?.species ? ` para a espécie **${hiveContext.species}**` : '';
  const boxModel = hiveContext?.boxModel ? ` (Caixa: ${hiveContext.boxModel})` : '';

  if (query.includes('forídeo') || query.includes('forideo') || query.includes('mosca') || query.includes('praga') || query.includes('larva')) {
    return `### 🚨 Protocolo de Combate Urgente a Forídeos (*Pseudohypocera kerteszi*)${species}${boxModel}

1. **Ação Imediata & Isolamento:**
   - Feche imediatamente a entrada da caixa com redutor ou tela fina por 24 a 48h.
   - Vede todas as frestas externas da caixa com fita crepe ou cera mista para impedir a entrada de novas moscas.

2. **Instalação de Armadilhas com Vinagre de Maçã:**
   - Coloque dentro da caixa (sobre o plástico/acetato ou melgueira) pequenos recipientes furados (furo de 2mm) contendo **vinagre de maçã 100% puro**.
   - O cheiro atrai os forídeos adultos, que entram e morrem afogados, sem atrair as abelhas.

3. **Limpeza e Aspiração de Focos:**
   - Abra a caixa em ambiente fechado/protegido. Aspire ou remova manualmente larvas e pupas.
   - Descarte potes de pólen ou mel rompidos que estejam fermentando ou contaminados.

4. **Alimentação Segura:**
   - Forneça alimento (xarope 1:1) **apenas à noite** e em alimentadores internos estanques (tipo bico de sucção ou dosador) sem derramar uma única gota.

*💡 Dica MeliApp:* Na aba **Loja**, você encontra armadilhas de precisão e sugadores elétricos para manejo profilático.`;
  }

  if (query.includes('formiga') || query.includes('cupim') || query.includes('ácaro') || query.includes('acaro') || query.includes('lagarta')) {
    return `### 🐜 Prevenção e Controle de Formigas e Pragas em Meliponários${species}

1. **Barreiras Físicas e Graxa em Cavaletes:**
   - Isole os pés do cavalete com graxa automotiva ou fita adesiva dupla-face especial.
   - Use protetores tipo copo plástico com óleo queimado ou água com detergente no suporte das caixas.

2. **Vedação das Caixas:**
   - Verifique o encaixe dos módulos INPA/AF. Use fita crepe nas emendas externas para evitar que formigas pequenas (como *Tapinoma* ou *Brachymyrmex*) acessem o ninho.
   - Abelhas fortes com boa quantidade de cerume e geoprópolis vedam frestas sozinhas, mas colônias recém-divididas precisam de auxílio constante.

3. **Manejo Profilático:**
   - Evite derrubar qualquer pingo de xarope, mel ou açúcar no chão do meliponário.
   - Mantenha a vegetação rasteira ao redor dos suportes roçada e limpa.`;
  }

  if (query.includes('xarope') || query.includes('alimenta') || query.includes('bife') || query.includes('açúcar') || query.includes('acucar') || query.includes('receita')) {
    return `### 🍯 Guia Completo de Alimentação Artificial para ASF${species}

#### 1. Xarope Energético Básico (Proporção 1:1)
- **Ingredientes:** 500g de açúcar cristal ou VHP + 500ml de água mineral ou fervida.
- **Preparo:** Aqueça a água até quase ferver, desligue o fogo e dissolva todo o açúcar até a calda ficar transparente.
- **Acidificação Opcional (Profilaxia):** Adicione 5 a 8 gotas de limão ou 3 gotas de extrato de própolis para evitar fermentação.
- **Validade:** Conservar em geladeira por até 7 dias. Fornecer em temperatura ambiente.

#### 2. Bife Proteico de Alta Performance
- **Ingredientes:** 70% de pólen apícola desidratado moído fino + 30% de mel de ASF ou xarope 1:1 espesso.
- **Preparo:** Misture até formar uma massa homogênea moldável (ponto de brigadeiro).
- **Manejo:** Envolva o bife em uma fina lâmina de cera mista alveolada (deixando apenas uma pequena fresta para acesso das abelhas) para blindar contra forídeos.

#### 3. Melhores Horários:
- Sempre forneça no final da tarde/início da noite para evitar pilhagem por abelhas vizinhas ou *Apis mellifera*.`;
  }

  if (query.includes('divis') || query.includes('multiplica') || query.includes('disco') || query.includes('maduro') || query.includes('enxame')) {
    return `### ✂️ Guia Passo a Passo de Divisão de Colônia (Método 1 para 1)${species}

#### 1. Critérios de Elegibilidade da Caixa-Mãe:
- Colônia forte com população densa de operárias.
- Pelo menos 4 a 6 discos de cria, com **discos superiores maduros (coloração clara/amarelada/esbranquiçada)**.
- Reservas abundantes de cerume, mel e pólen.

#### 2. Procedimento de Divisão:
1. **Preparação da Caixa Filha:** Esterilize a nova caixa racional (INPA/AF) e passe cera mista/própolis no fundo e no túnel de entrada para criar atratividade.
2. **Transferência de Cria:** Retire 2 a 3 discos de cria maduros da caixa-mãe. Apoie-os delicadamente sobre bolinhas de cera (pilares de sustentação) para não esmagar os alvéolos inferiores.
3. **Doação de Campeiras:** Coloque a **Caixa Filha** no local original da Caixa Mãe (para receber todas as campeiras que voltam do campo). Mova a **Caixa Mãe** para pelo menos 3 a 5 metros de distância.
4. **Alimentação Suave:** Comece a alimentar a caixa filha após 48 horas com pequenas porções de xarope 1:1.`;
  }

  if (query.includes('isca') || query.includes('atrativo') || query.includes('garrafa pet') || query.includes('captura')) {
    return `### 🪤 Guia de Confecção de Iscas PET e Atrativo para Enxameação

1. **Preparo do Atrativo Concentrado (Loção Atrativa):**
   - Em 500ml de álcool 70° ou de cereais, adicione 100g de geoprópolis de Mandaçaia/Uruçu, própolis de Jataí e cerume macerado.
   - Deixe curtir por 30 a 60 dias em frasco escuro, agitando semanalmente. Coe antes de usar.

2. **Montagem da Garrafa PET (Isca Racional):**
   - Use garrafas de 2L a 3L (para Jataí/Iraí) ou galões de 5L (para Mandaçaia/Uruçu).
   - Passe uma camada interna generosa do atrativo e deixe secar bem o álcool por 24h.
   - Envolva a garrafa em 4 a 6 folhas de jornal (isolamento térmico) e cubra com saco de lixo preto grosso ou lona (bloqueio total de luz).
   - Instale um joelho de PVC 3/4" ou bico de mangueira na ponta com cera na borda.

3. **Pontos Estratégicos de Instalação:**
   - Instale a 1.5m a 2.5m de altura em árvores frondosas, áreas sombreadas e protegidas de chuva.
   - Época ideal: Início da primavera até o meio do verão (setembro a fevereiro).`;
  }

  if (query.includes('mel') || query.includes('umidade') || query.includes('matura') || query.includes('pasteuriz') || query.includes('colheita')) {
    return `### 🍯 Manejo e Conservação do Mel de Abelhas Sem Ferrão (ASF)

#### 1. Características Naturais do Mel de ASF:
- **Umidade Natural:** Entre 22% e 32% (muito superior ao mel de *Apis*, que fica abaixo de 20%).
- **Propriedades:** Rico em compostos bioativos, acidez natural agradável e bactérias lácticas benéficas.

#### 2. Métodos Seguros de Conservação:
- **Refrigeração / Maturação a Frio (Recomendado):** Armazene em frascos de vidro esterilizados em geladeira (4°C a 8°C). Esse método preserva todos os aromas florais e enzimas ativas.
- **Pasteurização Lenta:** Aquecimento em banho-maria a **45°C por 15 minutos**. Estabiliza as leveduras sem degradar os flavonoides.
- **Desumidificação a Frio:** Uso de desumidificador de ar em câmara fechada para reduzir a umidade a ~19%.

#### 3. Boas Práticas na Colheita:
- Use sempre **sugador elétrico ou a vácuo com mangueira de silicone grau alimentício**, nunca esprema os potes para não misturar pólen e criar fermentação indesejada.`;
  }

  if (query.includes('caixa') || query.includes('inpa') || query.includes('madeira') || query.includes('espessura')) {
    return `### 📦 Modelos de Caixas Racionais e Dimensionamento

1. **Modelo INPA (Instituto Nacional de Pesquisas da Amazônia):**
   - **Vantagens:** Modular (fundo, ninho, sobreninho e melgueiras). Permite divisões limpas e colheitas sem estresse.
   - **Medidas Típicas:**
     - *Jataí / Iraí / Mirins:* 12x12 cm interno (módulos de 7cm de altura).
     - *Mandaçaia / Bugia:* 18x18 cm a 20x20 cm interno (módulos de 9-10cm de altura).
     - *Uruçu-nordestina / Tiúba:* 20x20 cm interno (módulos de 10-12cm de altura).

2. **Espessura da Madeira:**
   - Nunca use menos de 2.5cm de espessura (ideal de 3.0cm a 4.0cm) para garantir isolamento térmico adequado contra calor e frio excessivos.
   - Madeiras recomendadas: Cedro-rosa, Garapeira, Pinus tratado sem veneno, Freijó, Caxeta.`;
  }

  // Match dynamically against the built-in Bee Species Catalog
  const matchedSpecies = COMPREHENSIVE_BEE_SPECIES.find((sp) => {
    const pop = sp.popularName.toLowerCase();
    const sci = sp.scientificName.toLowerCase();
    return (
      pop.split('/').some((part) => {
        const clean = part.trim();
        return clean.length >= 4 && query.includes(clean);
      }) ||
      (sci.split(' ')[1] && query.includes(sci.split(' ')[1].toLowerCase()))
    );
  });

  if (matchedSpecies) {
    return `### 🐝 Ficha Técnica & Manejo: ${matchedSpecies.popularName} (*${matchedSpecies.scientificName}*)

- **Modelo de Caixa Recomendado:** ${matchedSpecies.recommendedBoxModel}
- **Produção Média de Mel:** ${matchedSpecies.honeyYieldPerYear} (Umidade típica: ${matchedSpecies.honeyMoistureRange || '22% - 28%'})
- **Temperamento / Dificuldade:** ${matchedSpecies.aggressiveness} • Nível ${matchedSpecies.difficulty}
- **Região & Bioma:** ${matchedSpecies.region || 'Brasil'} (${matchedSpecies.biome || 'Nativa'})
- **Raio de Voo Estimado:** ${matchedSpecies.flightRange || '500m a 1.500m'}
- **Morfologia:** ${matchedSpecies.morphologyNotes || matchedSpecies.description}
- **Entrada do Ninho:** ${matchedSpecies.nestEntranceNotes || 'Entrada característica em cerume ou geoprópolis.'}

*💡 Consulte o **Guia de Espécies ASF** para ver fotos em detalhe e comparação morfológica desta espécie.*`;
  }

  return `### 🌿 Recomendações Técnicas MeliBot${species}${boxModel}

Para otimizar o manejo do seu meliponário:

1. **Monitoramento Térmico e Frestas:**
   - Mantenha as caixas protegidas de sol direto e chuva forte (temperatura ideal de ninho entre 26°C e 32°C).
   - Vede sempre as uniões dos módulos com fita crepe ou própolis diluído.

2. **Calendário Floral e Nutrição:**
   - Faça vistorias quinzenais no outono/inverno para checar os potes de alimento.
   - Suplemente com xarope 1:1 e bife proteico envolto em cera quando as floradas diminuírem.

3. **Prevenção Sanitária:**
   - Mantenha armadilhas de vinagre de maçã sempre ativas no meliponário.
   - Nunca deixe sobras de alimentação artificial expostas por mais de 24 horas dentro da caixa.

Você pode me perguntar sobre **forídeos, formigas, receitas de xarope/bife, divisões passo a passo, modelos de caixas, iscas PET, conservação do mel ou o nome de qualquer espécie do catálogo**!`;
}

/**
 * Built-in zero-cost Botanical & Bee Species Research Generator using the local 140-plant Raízer catalog + species data.
 */
export function generateLocalFloraResearch(query: string, searchType?: string): LocalFloraResearchResult {
  const q = query.toLowerCase();

  // First check direct matches in the 140-plant Raízer catalog if not purely a bee species query
  const matchedPlants = findMatchingRaizerPlants(query);

  const isBeeSpecies =
    q.includes('jatai') ||
    q.includes('jataí') ||
    q.includes('mandaçaia') ||
    q.includes('mandacaia') ||
    q.includes('uruçu') ||
    q.includes('urucu') ||
    q.includes('iraí') ||
    q.includes('irai') ||
    q.includes('tubiba') ||
    q.includes('bugia') ||
    q.includes('tiúba') ||
    q.includes('tiuba') ||
    q.includes('mirim') ||
    q.includes('borá') ||
    q.includes('marmelada') ||
    q.includes('pasto floral para');

  if (isBeeSpecies) {
    let beeName = 'Abelha Jataí';
    let sciName = 'Tetragonisca angustula';
    let flightRadius = '400 a 600 metros';
    let flowerPreference = 'Flores miúdas a médias, corolas abertas, ricas em néctar doce e pólen fino de fácil coleta.';

    let championTrees = '- **Guapuruvu (*Schizolobium parahyba*):** Florada amarela abundante na primavera, néctar farto.\n- **Aroeira-pimenteira (*Schinus terebinthifolia*):** Fornece néctar, pólen e resina balsâmica de excelente qualidade.\n- **Ipê-amarelo e Roxo (*Handroanthus*):** Floração explosiva com altíssima atratividade para campeiras.';
    let championShrubs = '- **Dombéia (*Dombeya wallichii*):** A salvadora do inverno (Maio a Agosto), cachos pendentes com néctar ultra farto.\n- **Ora-pro-nóbis (*Pereskia aculeata*):** Explosão de flores brancas com néctar e altíssimo teor de pólen proteico.\n- **Amor-agarradinho (*Antigonon leptopus*):** Floração praticamente contínua o ano todo, atratividade nota 10 para Jataí.\n- **Assa-peixe (*Vernonia polysphaera*):** Florada outono/inverno que origina mel claro e suave.';
    let championGarden = '- **Manjericão (*Ocimum basilicum*):** Floração contínua de fácil cultivo em vasos, néctar constante.\n- **Cosmos (*Cosmos bipinnatus* & *Cosmos sulphureus*):** Excelente fonte de pólen de fácil acesso.\n- **Alecrim (*Salvia rosmarinus*):** Fornece néctar aromático durante grande parte do ano.';
    let championResin = '- **Aroeira-verde, Pitangueira e Araucária:** Fornecem resinas vegetais límpidas para a Jataí construir seu túnel de entrada e potes de alimento.';
    let calendarOverview = 'Primavera/Verão (Ora-pro-nóbis, Amor-agarradinho, Manjericão, Guapuruvu) | Outono/Inverno (Dombéia, Cipó-de-são-joão, Assa-peixe, Eucaliptos).';

    if (q.includes('mandaçaia') || q.includes('mandacaia') || q.includes('quadrifasciata')) {
      beeName = 'Abelha Mandaçaia';
      sciName = 'Melipona quadrifasciata';
      flightRadius = '1.000 a 1.500 metros';
      flowerPreference = 'Flores com alta produção de pólen proteico e néctar espesso (alto Brix), flores tubulares e de árvores nativas.';
      championTrees = '- **Aroeira-pimenteira (*Schinus terebinthifolia*):** Néctar e pólen farto indispensável para crias.\n- **Guapuruvu (*Schizolobium parahyba*):** Florada primaveril de grande escala.\n- **Ingazeiro (*Inga edulis* / *Inga vera*):** Néctar abundante e flores com estames compridos adorados por Meliponas.\n- **Eucalipto (*Eucalyptus grandis / citriodora*):** Excelente néctar de inverno/primavera.';
      championShrubs = '- **Dombéia (*Dombeya wallichii*):** Suporte nutricional crítico de inverno para manter a postura da rainha.\n- **Assa-peixe (*Vernonia polysphaera*):** Florada que resulta no famoso mel claro de Mandaçaia.\n- **Cipó-de-são-joão (*Pyrostegia venusta*):** Néctar abundante no período seco de inverno.\n- **Malvavisco (*Malvaviscus arboreus*):** Florada contínua muito visitada.';
      championGarden = '- **Girassol-mexicano (*Tithonia diversifolia*):** Pólen abundante e rústico.\n- **Goiabeira e Jabuticabeira:** Pólen floral e néctar de alta qualidade na primavera.';
      championResin = '- **Angico, Pinus e Eucaliptos:** Fornecem resina vegetal que as operárias misturam ao barro para criar o geoprópolis da entrada.';
      calendarOverview = 'Primavera (Goiaba, Ingá, Guapuruvu) | Verão (Aroeira, Eucalipto) | Outono/Inverno (Dombéia, Assa-peixe, Cipó-de-são-joão).';
    } else if (q.includes('uruçu') || q.includes('urucu') || q.includes('scutellaris') || q.includes('flavolineata')) {
      beeName = 'Abelha Uruçu';
      sciName = 'Melipona scutellaris / Melipona flavolineata';
      flightRadius = '1.500 a 2.000 metros';
      flowerPreference = 'Flores de grande porte, árvores do dossel da floresta, palmeiras e frutíferas tropicais com grande fluxo de néctar e pólen graúdo.';
      championTrees = '- **Cajueiro (*Anacardium occidentale*):** Néctar abundante com florada prolongada.\n- **Coqueiro (*Cocos nucifera*):** Produção ininterrupta de pólen fino e néctar.\n- **Sansão-do-campo (*Mimosa caesalpiniifolia*):** Florada branca com fartura extrema de pólen.\n- **Ingazeiros nativos (*Inga marginata*):** Grandes atratores de campeiras de Uruçu.';
      championShrubs = '- **Ora-pro-nóbis (*Pereskia aculeata*):** Florada exuberante com visitação em massa.\n- **Dombéia (*Dombeya wallichii*):** Excelente adaptação em regiões de serra e litoral.\n- **Vassourinha de botão (*Borreria verticillata*):** Néctar de apoio.';
      championGarden = '- **Maracujazeiro (*Passiflora edulis*):** Excelente polinização por abelhas grandes.\n- **Cosmos e Girassol:** Pólen rápido em canteiros ao redor das caixas.';
      championResin = '- **Almecegueira (*Protium heptaphyllum*) e Mangueiras:** Resinas perfumadas para o batume e vedação dos módulos.';
      calendarOverview = 'Ano todo no Nordeste e Sudeste: Coqueiro e Cajueiro (Primavera/Verão) | Sansão-do-campo e Ingá (Outono) | Ora-pro-nóbis e Dombéia (Inverno/Primavera).';
    } else if (q.includes('iraí') || q.includes('irai') || q.includes('testaceicornis') || q.includes('mirim') || q.includes('plebeia')) {
      beeName = 'Abelha Iraí & Mirins';
      sciName = 'Nannotrigona testaceicornis / Plebeia droryana';
      flightRadius = '300 a 500 metros';
      flowerPreference = 'Flores minúsculas e de corola rasa, inflorescências miúdas, ervas aromáticas e pequenos arbustos.';
      championTrees = '- **Aroeira-pimenteira:** Flores pequeninas ideais para a anatomia de abelhas pequenas.\n- **Resedá (*Lagerstroemia indica*):** Floração de verão muito visitada.\n- **Pitangueira e Aceroleira:** Flores brancas miúdas fáceis de forragear.';
      championShrubs = '- **Amor-agarradinho (*Antigonon leptopus*):** Cachos com néctar acessível.\n- **Dente-de-leão (*Taraxacum officinale*):** Pólen amarelo em abundância.\n- **Trevo-branco e Margaridinhas:** Forrageamento fácil no solo.';
      championGarden = '- **Manjericão, Alecrim, Orégano e Tomilho:** As flores das ervas aromáticas são as campeãs de visitação da Iraí e Mirim.\n- **Lavanda (*Lavandula*):** Néctar constante e atratividade alta.';
      championResin = '- **Resina de Araucária e Flores de Manjericão:** Utilizadas para confeccionar o tubo de cerume maleável característico da entrada.';
      calendarOverview = 'Primavera/Verão (Ervas aromáticas, Resedá, Amor-agarradinho) | Outono/Inverno (Dombéia, Alecrim, Trevo).';
    }

    const text = `# 🌸 Guia de Pasto Floral & Plantas Meliponófilas para ${beeName} (${sciName})

### 🐝 1. Perfil Forrageiro & Preferências Florais da Espécie
- **Espécie Alvo:** **${beeName}** (*${sciName}*)
- **Raio Médio de Voo / Forrageamento:** ${flightRadius} (recomenda-se plantar o pasto floral a menos de 50 metros das caixas).
- **Tipo de Flor Preferida:** ${flowerPreference}
- **Necessidades Nutricionais Críticas:** Alta necessidade de pólen de fácil digestão para postura da rainha, néctar com alto teor de açúcar e resinas vegetais aromáticas para elaboração de geoprópolis e batume.

---

### 🌳 2. Árvores Nativas Campeãs de Néctar & Pólen
${championTrees}

---

### 🌺 3. Arbustos & Trepadeiras Meliponófilas de Alta Performance
${championShrubs}

---

### 🌿 4. Ervas Aromáticas, Hortaliças & Jardim Meliponófilo
${championGarden}

---

### 🌲 5. Plantas Fornecedoras de Resina Vegetal & Geoprópolis
${championResin}

---

### 📅 6. Calendário Estratégico de Floradas (Pasto para as 4 Estações)
- **Panorama Geral:** ${calendarOverview}
- **Dica de Manejo:** Mantenha sempre um mix de pelo menos 3 espécies de épocas diferentes de floração ao redor do meliponário para zerar o risco de entressafra sem alimentação artificial.

---

### 📋 Resumo Estruturado para Catálogo
NOME_POPULAR: Pasto Floral para ${beeName}
NOME_CIENTIFICO: Mix Meliponófilo (${sciName})
FAMILIA: Flora Meliponófila Diversificada
RECURSO: Néctar & Pólen
MESES_FLORADA: 1,2,3,4,5,6,7,8,9,10,11,12
REGIAO: Todo o Brasil
ESPECIES_ATENDIDAS: ${beeName}
DESCRICAO_CURTA: Principais espécies botânicas, árvores nativas, arbustos de inverno e ervas aromáticas que compõem o pasto meliponófilo ideal para ${beeName}.
`;

    return {
      text,
      sources: [
        { title: 'Raízer Plantas para Abelhas (Catálogo Local Integrado)', uri: 'https://www.raizerplantasparaabelhas.com.br' },
        { title: 'A.B.E.L.H.A. - Plantas Visitadas por Abelhas Sem Ferrão', uri: 'https://abelha.org.br' },
        { title: 'Embrapa Meio Ambiente - Flora Meliponófila', uri: 'https://www.embrapa.br' },
        { title: 'Flora e Funga do Brasil', uri: 'http://floradobrasil.jbrj.gov.br' },
      ],
      webSearchQueries: [query],
      query,
      searchType,
    };
  }

  // If we found a real plant directly in our 140-plant Raízer catalog, use its rich botanical data!
  if (matchedPlants.length > 0) {
    const p = matchedPlants[0];
    const monthsStr = (p.bloomingMonths || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).join(',');
    const speciesStr = (p.attractiveForSpecies || ['Jataí', 'Mandaçaia', 'Uruçu', 'Iraí']).join(', ');

    const text = `# 🌿 ${p.plantName} (${p.scientificName}) - Ficha Técnica & Guia de Cultivo

### 📸 1. Identificação Botânica & Características
- **Nome Popular:** ${p.plantName}
- **Nome Científico:** *${p.scientificName}*
- **Categoria / Porte:** ${p.category}
- **Descrição Botânica:** ${p.description}

### 🍯 2. Recursos Oferecidos para Abelhas Sem Ferrão (ASF)
- **Recursos Principais:** ${p.valueType}
- **Atratividade:** Excelente opção validada no catálogo Raízer para fortalecimento de enxames, produção de mel e equilíbrio nutricional do meliponário.

### 🐝 3. Abelhas Nativas Sem Ferrão Beneficiadas
- **Espécies:** ${speciesStr}

### 📅 4. Calendário Floral & Pico Sazonal
- **Meses de Florada no Brasil:** Meses ${monthsStr}
- **Disponibilidade de Mudas:** ${p.approxPrice || 'Consulte na Loja'}

### 🌱 5. Guia Prático de Plantio, Cuidados & Manejo
- **Luminosidade:** Sol pleno a meia-sombra (mínimo de 4 a 6 horas diárias de luz).
- **Solo & Adubação:** Solo fértil, bem drenado, enriquecido com composto orgânico ou húmus.
- **Irrigação:** Regas regulares nas primeiras 4 semanas após o plantio; após enraizamento, regar em períodos secos.
- **Distância Ideal das Caixas:** Entre 2 e 20 metros do meliponário para maximizar o forrageamento.

---

### 📋 Resumo Estruturado para Catálogo
NOME_POPULAR: ${p.plantName}
NOME_CIENTIFICO: ${p.scientificName}
FAMILIA: Flora Meliponófila (${p.category})
RECURSO: ${p.valueType}
MESES_FLORADA: ${monthsStr}
REGIAO: Todo o Brasil
ESPECIES_ATENDIDAS: ${speciesStr}
DESCRICAO_CURTA: ${p.description}
`;

    return {
      text,
      sources: [
        { title: `Raízer Plantas para Abelhas — ${p.plantName}`, uri: p.raizerUrl || 'https://www.raizerplantasparaabelhas.com.br' },
        { title: 'A.B.E.L.H.A. - Associação Brasileira de Estudos das Abelhas', uri: 'https://abelha.org.br' },
        { title: 'Embrapa Meio Ambiente - Catálogo de Plantas Meliponófilas', uri: 'https://www.embrapa.br' },
      ],
      webSearchQueries: [query],
      query,
      searchType,
    };
  }

  // Fallback curated plant profiles
  let popularName = 'Ora-pro-nóbis';
  let sciName = 'Pereskia aculeata';
  let family = 'Cactaceae';
  let resource = 'Néctar & Pólen';
  let months = '1,2,3,4,11,12';
  let region = 'Sudeste, Sul e Nordeste';
  let species = 'Jataí, Mandaçaia, Uruçu, Iraí, Mirins';
  let desc = 'Excelente trepadeira cactácea com floração branca intensa e altíssimo teor proteico para todas as espécies de abelhas nativas.';

  if (q.includes('domb')) {
    popularName = 'Dombéia (Aura de Prata / Dombeya)';
    sciName = 'Dombeya wallichii';
    family = 'Malvaceae';
    resource = 'Néctar & Pólen';
    months = '5,6,7,8';
    region = 'Todo o Brasil (especialmente Sul e Sudeste)';
    species = 'Jataí, Mandaçaia, Uruçu, Bugia, Tubiba, Iraí';
    desc = 'Arbusto floral indispensável para o meliponário. Floresce no auge do inverno fornecendo néctar farto quando o pasto nativo é escasso.';
  } else if (q.includes('amor') || q.includes('agarradinho')) {
    popularName = 'Amor-agarradinho';
    sciName = 'Antigonon leptopus';
    family = 'Polygonaceae';
    resource = 'Néctar & Pólen';
    months = '1,2,3,4,9,10,11,12';
    region = 'Todo o Brasil';
    species = 'Jataí, Iraí, Mirins, Marmelada, Uruçu';
    desc = 'Trepadeira de crescimento vigoroso com cachos florais rosa ou brancos. Floração contínua durante praticamente o ano todo.';
  } else if (q.includes('assa') || q.includes('peixe')) {
    popularName = 'Assa-peixe';
    sciName = 'Vernonia polysphaera';
    family = 'Asteraceae';
    resource = 'Néctar';
    months = '4,5,6,7';
    region = 'Cerrado, Mata Atlântica e Sudeste';
    species = 'Mandaçaia, Jataí, Uruçu Amarela, Tubiba';
    desc = 'Planta medicinal e apícola rústica que produz um dos méis mais claros, suaves e valorizados pelas abelhas sem ferrão.';
  } else if (q.includes('cipo') || q.includes('cipó') || q.includes('sao joao') || q.includes('são joão')) {
    popularName = 'Cipó-de-são-joão';
    sciName = 'Pyrostegia venusta';
    family = 'Bignoniaceae';
    resource = 'Néctar';
    months = '5,6,7,8';
    region = 'Mata Atlântica e Cerrado';
    species = 'Mandaçaia, Uruçu, Jataí, Tubiba';
    desc = 'Trepadeira nativa espetacular com cachos de flores alaranjadas vibrantes que fornecem alimento salvador no inverno seco.';
  }

  const text = `# 🌿 ${popularName} (${sciName}) - Ficha Técnica & Guia de Cultivo

### 📸 1. Identificação Botânica & Características
- **Nome Popular:** ${popularName}
- **Nome Científico:** *${sciName}*
- **Família Botânica:** ${family}
- **Bioma de Ocorrência:** ${region}

### 🍯 2. Recursos Oferecidos para Abelhas Sem Ferrão (ASF)
- **Recursos Principais:** ${resource}
- **Concentração de Açúcares (Brix):** Alta concentração néctarica (28° a 42° Brix).

### 🐝 3. Abelhas Nativas Sem Ferrão Beneficiadas
- **Espécies:** ${species}

### 📅 4. Calendário Floral & Pico Sazonal
- **Meses de Florada no Brasil:** Meses ${months}

### 🌱 5. Guia Prático de Plantio, Cuidados & Manejo
- **Luminosidade:** Sol pleno (4 a 6 horas diárias).
- **Solo:** Solo fértil, bem drenado, enriquecido com matéria orgânica.
- **Distância Ideal das Caixas:** De 2 a 15 metros do meliponário.

---

### 📋 Resumo Estruturado para Catálogo
NOME_POPULAR: ${popularName}
NOME_CIENTIFICO: ${sciName}
FAMILIA: ${family}
RECURSO: ${resource}
MESES_FLORADA: ${months}
REGIAO: ${region}
ESPECIES_ATENDIDAS: ${species}
DESCRICAO_CURTA: ${desc}
`;

  return {
    text,
    sources: [
      { title: 'Raízer Plantas para Abelhas (Mudas & Pasto Meliponófilo)', uri: 'https://www.raizerplantasparaabelhas.com.br' },
      { title: 'A.B.E.L.H.A. - Associação Brasileira de Estudos das Abelhas', uri: 'https://abelha.org.br' },
      { title: 'Embrapa Meio Ambiente - Catálogo de Plantas Meliponófilas', uri: 'https://www.embrapa.br' },
    ],
    webSearchQueries: [query],
    query,
    searchType,
  };
}
