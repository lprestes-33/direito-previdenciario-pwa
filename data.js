// =========================================================================
// DATA LAYER — DIREITO PREVIDENCIÁRIO (NOV/2026)
// =========================================================================

const SEGURADOS_DATA = [
  {
    id: `empregado`,
    name: `Empregado (Urbano e Rural)`,
    badge: `Obrigatório`,
    maternidade: `Isento de carência (imediato)`,
    salarioFamilia: `Sim (até teto R$ 1.980,38 em 2026)`,
    custeio15: `Empresa paga os 15 primeiros dias na incapacidade temporária; INSS assume a partir do 16º dia.`,
    grace: `12 meses (+12m se >120 contribuições; +12m se desemprego involuntário = até 36 meses). Demissão por justa causa NÃO retira o período de graça (OAB 45º Q69).`,
    trap: `Empregado que sofre acidente de trabalho e retorna plenamente recuperado não recebe auxílio-acidente (que exige sequela redutora), mas goza de estabilidade de 12 meses (OAB 45º Q70).`
  },
  {
    id: `domestico`,
    name: `Empregado Doméstico`,
    badge: `Obrigatório`,
    maternidade: `Isento de carência (OAB 38º Q69 / Art. 26, VI)`,
    salarioFamilia: `Sim — basta certidão de nascimento (dispensa vacinação e escola, Q3)`,
    custeio15: `INSS paga desde o 1º dia de afastamento (não há empresa empregadora para adiantar 15 dias).`,
    grace: `12 meses após cessar contribuições (+prorrogações do art. 15). Renda do salário-maternidade: último salário de contribuição informado.`,
    trap: `Doméstico é coberto pelo RGPS inclusive para acidente de trabalho ocorrido na residência do empregador, dispensando carência de 12 meses no auxílio por incapacidade temporária acidentário (OAB 46º Q70).`
  },
  {
    id: `ci`,
    name: `Contribuinte Individual (Empresário / Autônomo)`,
    badge: `Obrigatório`,
    maternidade: `1 contribuição prévia (após ADI 2.110/DF)`,
    salarioFamilia: `NÃO tem direito (rol taxativo do art. 65 exclui CI)`,
    custeio15: `INSS paga desde o 1º dia de incapacidade (após carência de 12m em doença comum).`,
    grace: `12 meses após cessar as contribuições (ou último recolhimento válido).`,
    trap: `Sócio administrador que recebe pró-labore é contribuinte individual obrigatório — mesmo que faça trabalho voluntário, não vira facultativo por essa razão (OAB 38º Q70). Eletricista autônomo para pessoas físicas também é CI obrigatório, jamais avulso (OAB 44º Q70).`
  },
  {
    id: `avulso`,
    name: `Trabalhador Avulso`,
    badge: `Obrigatório`,
    maternidade: `Isento de carência (imediato)`,
    salarioFamilia: `Sim (OAB 39º Q69 — baixa renda, carência zero)`,
    custeio15: `INSS paga desde o 1º dia (intermediação por OGMO ou sindicato, sem vínculo empregatício).`,
    grace: `12 meses após cessar a atividade intermediada.`,
    trap: `Não exige carência para salário-família: ainda que tenha iniciado contribuições há apenas 4 meses, já recebe na proporção do número de filhos (OAB 39º Q69).`
  },
  {
    id: `especial`,
    name: `Segurado Especial (Rural / Economia Familiar)`,
    badge: `Obrigatório`,
    maternidade: `1 contribuição ou comprovação de exercício rural (após ADI 2.110)`,
    salarioFamilia: `NÃO tem direito (art. 65 da Lei 8.213)`,
    custeio15: `Aposentadoria por idade rural: 60 anos (H) / 55 anos (M) + 180 meses de efetivo labor rural.`,
    grace: `12 meses após cessação da atividade rural.`,
    trap: `Prova exclusivamente testemunhal não basta para comprovar atividade rural (Súmula 149/STJ). Renda do salário-maternidade é de 1/12 da última contribuição anual (garantido o piso de 1 SM).`
  },
  {
    id: `facultativo`,
    name: `Segurado Facultativo`,
    badge: `Opcional (≥ 16 anos)`,
    maternidade: `1 contribuição prévia (após ADI 2.110/DF)`,
    salarioFamilia: `NÃO tem direito`,
    custeio15: `Carência padrão de 12 meses para incapacidade comum.`,
    grace: `Apenas 6 meses após o último recolhimento (Art. 15, VI — menor prazo!).`,
    trap: `Servidor público vinculado a RPPS é VEDADO de filiar-se como facultativo ao RGPS (§ 5º art. 201 CF). Só ingressa no RGPS se exercer atividade remunerada lícita concomitante, caso em que será obrigatório (OAB 47º Q70).`
  },
  {
    id: `rpps`,
    name: `Servidor Público Efetivo (RPPS)`,
    badge: `Regime Próprio`,
    maternidade: `Regras estatutárias do ente federativo`,
    salarioFamilia: `Regras do estatuto próprio`,
    custeio15: `Filiado automaticamente ao RPPS desde a posse/exercício no cargo efetivo (OAB 41º Q69).`,
    grace: `Contagem recíproca: pode averbar contribuições pretéritas de CI/empregado do RGPS via CTC.`,
    trap: `Concurseiro aprovado na AGU (cargo efetivo federal) passa automaticamente ao RPPS da União, mas não pode descartar contribuições anteriores do RGPS graças à contagem recíproca constitucional (OAB 41º Q69).`
  }
];

const CASE_2_QUESTIONS = [
  {
    q: `1. O fato de Ana estar desempregada na data do parto impede, por si só, a concessão do salário-maternidade?`,
    a: `Não. A perda do emprego em março de 2026 não retira automaticamente a proteção previdenciária. Se o parto ocorrer enquanto Ana ainda mantiver a qualidade de segurada (período de graça) e houver carência cumprida (que, aliás, para empregada é dispensada e para desempregada em período de graça já foi amplamente superada pelos 4 anos de CLT), o salário-maternidade é devido e pago diretamente pelo INSS.`
  },
  {
    q: `2. O que significa manter a qualidade de segurada? Como esse requisito deve ser analisado no caso apresentado?`,
    a: `Manter a qualidade de segurado significa preservar o vínculo jurídico protetivo com o RGPS mesmo sem recolher contribuições mensais temporariamente (Art. 15 da Lei nº 8.213/1991). Ana trabalhou 4 anos como empregada; ao sair em 31/03/2026, iniciou-se automaticamente o período de graça de 12 meses (Art. 15, II), podendo ser acrescido de mais 12 meses se comprovar situação de desemprego involuntário em órgão próprio (Art. 15, § 2º).`
  },
  {
    q: `3. O encerramento do contrato de trabalho em março de 2026 interfere no direito ao benefício? De que maneira?`,
    a: `Interfere apenas na forma de pagamento e no cálculo da renda mensal, não na existência do direito. Como o parto ocorreu em agosto de 2026 (apenas 5 meses após o desligamento), ela está plenamente dentro do período de graça de 12 meses. Contudo, como não há mais empregador ativo, o pedido e o pagamento são feitos diretamente pelo INSS, e a RMI será calculada em 1/12 da soma dos 12 últimos salários de contribuição apurados em até 15 meses (respeitado o piso de 1 SM).`
  },
  {
    q: `4. É necessário que Ana volte a trabalhar ou faça novas contribuições para requerer o salário-maternidade?`,
    a: `Não. A informação da amiga está incorreta. Ana já possui a qualidade de segurada pelo período de graça e 4 anos de contribuições prévias (além de a ADI 2.110/DF ter afastado a antiga carência de 10 contribuições e a empregada já ser isenta). Não é necessário voltar a trabalhar nem verter contribuições como facultativa antes do pedido.`
  },
  {
    q: `5. Quais documentos e informações devem ser verificados antes da apresentação do pedido?`,
    a: `Deve-se verificar: (a) Certidão de nascimento da criança (ou atestado médico em caso de pedido a partir do 8º mês de gestação/natimorto); (b) Documento de identificação com foto e CPF de Ana; (c) Carteira de Trabalho (CTPS física ou digital) e TRCT comprovando o término do vínculo em 31/03/2026; (d) Extrato do CNIS atualizado para checar os 12 últimos salários de contribuição; (e) Comprovante de desemprego involuntário/seguro-desemprego, se houver.`
  },
  {
    q: `6. Como vocês orientariam Ana sobre a possibilidade de requerer o benefício e os fundamentos jurídicos da orientação?`,
    a: `Orientar Ana a protocolar imediatamente o requerimento administrativo pelo portal ou aplicativo Meu INSS (ou central 135) tão logo tenha a certidão de nascimento (ou atestado médico específico). Fundamentar no art. 71 e art. 15, inciso II (e § 2º) da Lei nº 8.213/1991, no art. 97, parágrafo único, do Decreto nº 3.048/1999 (direito da segurada desempregada em período de graça) e na ADI 2.110/DF do STF.`
  }
];

const BENEFITS_MATRIX = [
  {
    id: `pensao`,
    name: `Pensão por Morte`,
    tags: [`nocarencia`, `ec103`],
    beneficiaries: `Dependentes (1ª classe presumida: cônjuge, companheiro, filhos ≤21 ou inválidos; 2ª pais; 3ª irmãos comprovando dependência).`,
    carencia: `Sem carência (mas exige 18 contribuições + 2 anos união para durar mais de 4 meses, salvo acidente).`,
    rmi: `50% cota familiar + 10% por dependente (teto 100%). Cota que cessa não é redistribuída (EC 103).`,
    critical: `Requerimento em até 90 dias (180d menor de 16a) retroage ao óbito (OAB 39º Q70). Homicídio doloso transitado impede; Tema 529/STF veda rateio em uniões simultâneas.`
  },
  {
    id: `maternidade`,
    name: `Salário-Maternidade`,
    tags: [`nocarencia`, `carencia`],
    beneficiaries: `Seguradas gestantes, adotantes (criança até 12 anos — 120 dias) ou em aborto não criminoso (14 dias).`,
    carencia: `Empregada/doméstica/avulsa: zero. CI/facultativa/especial: 1 contribuição prévia (ADI 2.110/DF).`,
    rmi: `Empregada: integral; Doméstica: último SC; CI/facult./desemp.: 1/12 dos 12 últimos SC (até 15m); Especial: 1/12 anual (piso 1 SM).`,
    critical: `ADI 6327: internação UTI >2 semanas adia início dos 120 dias para a alta. RE 576.967: sem contribuição patronal. Art. 71-B: transfere ao cônjuge se falecer.`
  },
  {
    id: `reclusao`,
    name: `Auxílio-Reclusão`,
    tags: [`carencia`, `baixarenda`, `ec103`],
    beneficiaries: `Dependentes do segurado de baixa renda recolhido à prisão em REGIME FECHADO.`,
    carencia: `24 contribuições mensais (MP 871 / Lei 13.846/2019 — OAB 40º Q70).`,
    rmi: `1 salário mínimo fixo, rateado em partes iguais entre os dependentes elegíveis da mesma classe.`,
    critical: `Média dos últimos 12m define baixa renda (Tema 896/STJ: desempregado = R$ 0 = baixa renda). Trabalho no presídio não cancela (OAB 43º Q70). Lei antifacção (03/2026) veda p/ org. criminosa ultraviolenta/milícia.`
  },
  {
    id: `familia`,
    name: `Salário-Família`,
    tags: [`nocarencia`, `baixarenda`],
    beneficiaries: `Empregado (urbano, rural, doméstico) e avulso de baixa renda com filhos até 14 anos ou inválidos. Exclui CI, especial e facultativo.`,
    carencia: `Zero (carência dispensada — OAB 39º Q69).`,
    rmi: `Cota fixa de R$ 67,54 por filho se remuneração mensal ≤ R$ 1.980,38 (Portaria MPS/MF 13/2026). Sistema "tudo ou nada".`,
    critical: `Exige vacinação anual (até 6a) e frequência escolar semestral (4–14a), EXCETO para empregado doméstico (basta certidão de nascimento).`
  },
  {
    id: `incap_temp`,
    name: `Auxílio por Incapacidade Temporária`,
    tags: [`carencia`, `nocarencia`],
    beneficiaries: `Todos os segurados com incapacidade temporária para o trabalho habitual superior a 15 dias consecutivos.`,
    carencia: `12 contribuições mensais (dispensada em acidente de qualquer natureza/trabalho e doenças graves — OAB 46º Q70 / 47º Q69).`,
    rmi: `91% do salário de benefício, limitado à média dos 12 últimos salários de contribuição.`,
    critical: `Empresa paga 15 primeiros dias do empregado; demais segurados recebem desde o 1º dia. Alta programada é constitucional (cessa em 120d se sem prazo; análise documental ≤ 30 dias).`
  },
  {
    id: `incap_perm`,
    name: `Aposentadoria por Incapacidade Permanente`,
    tags: [`carencia`, `nocarencia`, `ec103`],
    beneficiaries: `Segurado incapaz total e permanentemente para toda atividade, insuscetível de reabilitação profissional (obrigatória, inclui prótese/transporte — OAB 44º Q69).`,
    carencia: `12 contribuições mensais (dispensada em acidente e doenças graves).`,
    rmi: `60% da média + 2% por ano acima de 20H/15M (100% da média se acidente/doença do trabalho). +25% se assistência permanente.`,
    critical: `Adicional de 25% pode superar o teto, é recalculado com o reajuste, mas NÃO incorpora à pensão (OAB 42º Q70). Volta voluntária cancela imediatamente (OAB 40º Q69). Recuperação parcial gera mensalidade de recuperação (100%/50%/25% a cada 6m).`
  },
  {
    id: `aux_acidente`,
    name: `Auxílio-Acidente`,
    tags: [`nocarencia`],
    beneficiaries: `Empregado, doméstico, avulso e segurado especial (exclui CI e facultativo) com sequela permanente pós-consolidação das lesões.`,
    carencia: `Zero (dispensada a carência).`,
    rmi: `50% do salário de benefício (natureza indenizatória, acumulável com salário, cessa na aposentadoria).`,
    critical: `Exige redução da capacidade laborativa habitual após alta (OAB 41º Q70). Se houver recuperação plena sem sequela, não há auxílio-acidente (OAB 45º Q70).`
  }
];

const CASE_1_QUESTIONS = [
  {
    q: `1. Quais são os requisitos legais para a concessão da pensão por morte nesse caso?`,
    a: `São três os requisitos cumulativos (Art. 74 da Lei nº 8.213/1991): (a) Ocorrência do fato gerador óbito (ou morte presumida); (b) Qualidade de segurado do instituidor na data do falecimento (José era empregado ativo); (c) Condição de dependente dos requerentes. Não há exigência de carência mínima para a concessão, embora o número de contribuições (18) e o tempo de união (2 anos) influenciem a duração da cota da companheira.`
  },
  {
    q: `2. A ausência de casamento civil impede o reconhecimento do direito de Mariana? Como a união estável pode ser comprovada?`,
    a: `Não impede. A Constituição (art. 226, § 3º) e a Lei nº 8.213/1991 (art. 16, I e § 3º) equiparam a companheira em união estável ao cônjuge na 1ª classe de dependentes. A comprovação administrativa exige início de prova material contemporânea (mínimo de 2 documentos produzidos nos últimos 24 meses antes do óbito, art. 16, § 5º, da Lei 8.213/91, incluído pela Lei 13.846/2019), como certidão de nascimento do filho em comum (Pedro), comprovante de residência no mesmo endereço, conta bancária conjunta, declaração de IR ou plano de saúde.`
  },
  {
    q: `3. Pedro possui direito à pensão por morte? A dependência econômica precisa ser comprovada?`,
    a: `Sim. Pedro, com 12 anos, é filho menor de 21 anos não emancipado, integrando a 1ª classe de dependentes (Art. 16, I). Para os dependentes da 1ª classe (cônjuge, companheiro e filho menor de 21 ou inválido/deficiente), a dependência econômica é PRESUMIDA de forma absoluta pela lei (Art. 16, § 4º), dispensando qualquer prova adicional de sustento.`
  },
  {
    q: `4. Quais documentos vocês solicitariam para instruir o requerimento administrativo?`,
    a: `Certidão de óbito de José; documentos pessoais (RG/CPF) de Mariana e Pedro; certidão de nascimento de Pedro; documentos laborais de José (CTPS e CNIS); e ao menos dois documentos contemporâneos comprobatórios da união estável (além da própria certidão de nascimento de Pedro: comprovantes de endereço comum, contas conjuntas, apólice de seguro, plano de saúde como dependente ou declaração de Imposto de Renda).`
  },
  {
    q: `5. A pensão por morte de Mariana será necessariamente vitalícia? Quais elementos precisam ser considerados para determinar sua duração?`,
    a: `Não necessariamente. A duração depende de três fatores (Art. 77, § 2º, V, da Lei 8.213/91 + Portaria ME nº 424/2020): (1) Carência de 18 contribuições mensais de José (cumprida); (2) Tempo mínimo de 2 anos de união estável (cumprido: 8 anos); e (3) Idade de Mariana na data do óbito (setembro de 2026). Com os dois primeiros requisitos preenchidos, a cota só será vitalícia se Mariana tiver 45 anos ou mais na data do óbito (faixa atual da Portaria 424/2020); se for mais jovem, durará de 3 a 20 anos conforme a faixa etária. Já a cota de Pedro dura até ele completar 21 anos (ou enquanto durar eventual invalidez/deficiência).`
  },
  {
    q: `6. Como vocês orientariam Mariana e Pedro sobre o requerimento do benefício?`,
    a: `Orientar Mariana a protocolar o requerimento administrativo pelo Meu INSS em até 90 dias após o óbito (para garantir o pagamento retroativo desde a data do falecimento — para Pedro, menor de 16 anos, o prazo é de até 180 dias). Explicar o cálculo das cotas pela EC 103/2019: 50% cota familiar + 10% Mariana + 10% Pedro = 70% do benefício de José (rateados 35% para cada); quando Pedro completar 21 anos, sua cota de 10% cessará sem redistribuição para Mariana, caindo o valor global para 60%.`
  }
];

const SRS_DECK = [
  {
    id: `srs1`,
    topic: `ec103`,
    front: `EC 103/2019: Qual é a pontuação exigida em 2026 na regra de transição por pontos?`,
    back: `Homem: 103 pontos (com mín. 35 anos de contribuição; teto de 105 em 2028). Mulher: 93 pontos (com mín. 30 anos de contribuição; teto de 100 em 2033). Começou em 96H/86M em 2019 e sobe +1 ponto por ano.`
  },
  {
    id: `srs2`,
    topic: `ec103`,
    front: `Qual a única regra de transição da EC 103/2019 que aplica o Fator Previdenciário e quem pode usá-la?`,
    back: `Pedágio de 50%. Exige que em 13/11/2019 faltassem menos de 2 anos (ou seja, ter mais de 33 anos H ou mais de 28 anos M naquela data). Não exige idade mínima, mas incide o fator previdenciário.`
  },
  {
    id: `srs3`,
    topic: `ec103`,
    front: `Quais são as idades fixas e a forma de cálculo do Pedágio de 100%?`,
    back: `Idade fixa: 60 anos (homem) e 57 anos (mulher), além de cumprir 100% do tempo que faltava em 13/11/2019 para atingir 35H/30M. Cálculo vantajoso: 100% da média salarial integral (sem redutor de 60% + 2%).`
  },
  {
    id: `srs4`,
    topic: `ec103`,
    front: `Na Aposentadoria Híbrida (tempo rural + urbano), aplica-se a redução de 5 anos na idade?`,
    back: `NÃO. A aposentadoria híbrida exige a idade urbana cheia (65 anos H / 62 anos M), pouco importando a ordem de prestação das atividades (rural antes ou depois do urbano).`
  },
  {
    id: `srs5`,
    topic: `beneficios`,
    front: `Como funcionam as cotas da Pensão por Morte na EC 103/2019 quando um filho completa 21 anos?`,
    back: `Cota familiar de 50% + 10% por dependente (teto 100%). Ao completar 21 anos, a cota de 10% do filho NÃO é redistribuída ao cônjuge — ela simplesmente desaparece (salvo se houver mais de 5 dependentes, caso em que a "gordura" acima de 100% absorve a primeira saída).`
  },
  {
    id: `srs6`,
    topic: `beneficios`,
    front: `Quando a pensão por morte para cônjuge/companheiro NÃO fica limitada a 4 meses mesmo com menos de 18 contribuições ou menos de 2 anos de união?`,
    back: `Quando o óbito decorrer de acidente de qualquer natureza ou de doença profissional ou do trabalho. Nesses casos, afastam-se as duas exigências prévias e aplica-se diretamente a tabela de duração por idade.`
  },
  {
    id: `srs7`,
    topic: `beneficios`,
    front: `Qual o prazo para requerer a Pensão por Morte e receber desde a data do óbito?`,
    back: `Até 90 dias após o óbito (regra geral) ou até 180 dias para filho menor de 16 anos. Passado o prazo, a data de início do benefício (DIB) será a data do requerimento (DER).`
  },
  {
    id: `srs8`,
    topic: `juris`,
    front: `O que decidiu o STF na ADI 2.110/DF sobre a carência do Salário-Maternidade?`,
    back: `Declarou inconstitucional a exigência de 10 contribuições mensais para contribuinte individual, facultativa e segurada especial. Agora, para empregada/doméstica/avulsa independe de carência; para as demais, basta 1 única contribuição prévia ao parto/adoção.`
  },
  {
    id: `srs9`,
    topic: `juris`,
    front: `Qual o impacto da ADI 6327 (STF) quando mãe ou recém-nascido ficam internados em UTI após o parto?`,
    back: `Se a internação hospitalar relacionada ao parto superar 2 semanas, o termo inicial do período de 120 dias do salário-maternidade é prorrogado, passando a contar somente após a alta hospitalar.`
  },
  {
    id: `srs10`,
    topic: `beneficios`,
    front: `A empregada doméstica precisa apresentar carteira de vacinação e frequência escolar para manter o Salário-Família?`,
    back: `NÃO. Para a empregada doméstica, a certidão de nascimento do filho é a única exigência legal (Art. 67 da Lei 8.213/91 dispensa vacinação e escola para doméstica, exigindo-as apenas dos demais segurados elegíveis).`
  },
  {
    id: `srs11`,
    topic: `beneficios`,
    front: `Como funciona o limite de remuneração do Salário-Família (R$ 1.980,38 em 2026) se o empregado fizer horas extras em um mês?`,
    back: `Sistema "tudo ou nada" mensal: se ultrapassar R$ 1.980,38 no mês das horas extras, perde integralmente as cotas naquele mês; se voltar abaixo do teto no mês seguinte, volta a recebê-las normalmente.`
  },
  {
    id: `srs12`,
    topic: `juris`,
    front: `Como o Tema 896/STJ trata o segurado desempregado na apuração da baixa renda do Auxílio-Reclusão?`,
    back: `Se não houve salários de contribuição nos últimos 12 meses antes da prisão, a média apurada é R$ 0,00 — o que o enquadra automaticamente como segurado de baixa renda (mantendo-se a carência de 24 meses e o regime fechado).`
  },
  {
    id: `srs13`,
    topic: `beneficios`,
    front: `O exercício de atividade remunerada dentro do presídio em regime fechado cancela o Auxílio-Reclusão da família?`,
    back: `NÃO. O trabalho remunerado do recluso em regime fechado não acarreta a perda do auxílio-reclusão para os seus dependentes (Art. 80, § 7º, da Lei 8.213/91 — OAB 43º Q70).`
  },
  {
    id: `srs14`,
    topic: `beneficios`,
    front: `Sobre o acréscimo de 25% na Aposentadoria por Incapacidade Permanente (grande invalidez), quais são as 3 regras-chave?`,
    back: `1) Pode ultrapassar o teto do RGPS; 2) É recalculado sempre que o benefício principal for reajustado; 3) NÃO se incorpora à pensão por morte e NÃO se estende ao auxílio temporário (OAB 42º Q70).`
  },
  {
    id: `srs15`,
    topic: `beneficios`,
    front: `O que é a "mensalidade de recuperação" na Aposentadoria por Incapacidade Permanente?`,
    back: `Para o contribuinte individual/sem vínculo (ou após 5 anos / recuperação parcial), o benefício não cessa de imediato, mas em rampa de 18 meses: 100% nos primeiros 6 meses, 50% nos 6 meses seguintes e 25% nos 6 últimos.`
  },
  {
    id: `srs16`,
    topic: `juris`,
    front: `Quais duas rendas são EXCLUÍDAS do cálculo da renda familiar per capita do BPC/LOAS?`,
    back: `1) Aposentadoria ou BPC de até 1 salário mínimo recebido por outro idoso ou pessoa com deficiência do grupo familiar; 2) Rendimentos de estágio supervisionado e aprendizagem.`
  },
  {
    id: `srs17`,
    topic: `juris`,
    front: `Quando a renda per capita do BPC/LOAS pode ser ampliada de 1/4 para até 1/2 salário mínimo pela lei (Art. 20-B)?`,
    back: `Não é automática: exige comprovação de orçamento comprometido com despesas exclusivas de saúde, fraldas, alimentos especiais e medicamentos não fornecidos pelo SUS/SUAS, somado ao grau da deficiência ou à dependência de terceiros nas atividades básicas.`
  },
  {
    id: `srs18`,
    topic: `juris`,
    front: `O INSS pode suspender administrativamente BPC concedido por sentença judicial? Qual o prazo prescricional para cobrar valores indevidos?`,
    back: `Sim, o STJ rejeitou a tese do paralelismo das formas: o INSS pode suspender administrativamente benefício judicial desde que garanta contraditório e ampla defesa. A ação de ressarcimento ao erário prescreve em 5 anos, mesmo em caso de má-fé (STJ Info 768).`
  }
];

const QUIZ_BANK = [
  // --- 20 QUESTÕES OFICIAIS OAB (38º ao 47º) ---
  {
    id: `oab38-69`,
    source: `oab`,
    examLabel: `38º Exame OAB · Q69`,
    level: `level3`,
    topic: `maternidade`,
    stem: `Maria, empregada doméstica, deu à luz um menino. No mês em que seu filho nasceu, foram contabilizadas sete contribuições mensais feitas por ela para o Regime Geral de Previdência Social. Em relação ao salário-maternidade solicitado por Maria, assinale a afirmativa correta.`,
    options: [
      `Ela tem direito, pois a concessão desse benefício para as empregadas domésticas independe de carência.`,
      `Ela terá direito, desde que contribua por mais três meses para o Regime Geral de Previdência Social.`,
      `Ela não tem direito, já que não cumpriu o período de carência para a concessão do benefício.`,
      `Ela não tem direito, pois as empregadas domésticas não podem gozar desse benefício.`
    ],
    answer: 0,
    explanation: `Gabarito OAB: A. Nos termos do art. 26, VI, da Lei nº 8.213/1991, o salário-maternidade para empregada, empregada doméstica e trabalhadora avulsa independe de carência. Nota de atualização: em 2024, o STF (ADI 2.110/DF) estendeu a inconstitucionalidade da carência de 10 contribuições também às demais seguradas, bastando 1 contribuição.`
  },
  {
    id: `oab38-70`,
    source: `oab`,
    examLabel: `38º Exame OAB · Q70`,
    level: `level3`,
    topic: `segurados`,
    stem: `Manoel, empresário do segmento de alimentação, desempenha suas atividades como sócio administrador de sua sociedade empresária, recebendo seu pró-labore regularmente. Além disso, é engajado em ações voluntárias em prol de pessoas carentes. Sobre os direitos previdenciários de Manoel, assinale a afirmativa correta.`,
    options: [
      `Devido à atividade beneficente de Manoel, ele poderá verter contribuições ao RGPS na condição de facultativo, além de seus aportes como empresário.`,
      `Na condição de empresário administrador de sua sociedade empresária, Manoel é segurado obrigatório do RGPS, como contribuinte individual.`,
      `Manoel, na condição de administrador, não poderá aposentar-se por invalidez, tendo em vista a prestação ser restrita a segurados empregados.`,
      `Manoel, caso encerre suas atividades profissionais, não poderá manter recolhimentos ao RGPS, haja vista a perda da qualidade de segurado.`
    ],
    answer: 1,
    explanation: `Gabarito OAB: B. O sócio administrador que recebe remuneração (pró-labore) é segurado obrigatório como contribuinte individual (Art. 11, V, "f", Lei 8.213/91). Quem já é segurado obrigatório não pode contribuir simultaneamente como facultativo.`
  },
  {
    id: `oab39-69`,
    source: `oab`,
    examLabel: `39º Exame OAB · Q69`,
    level: `level3`,
    topic: `maternidade`,
    stem: `Marina, empregada doméstica, é casada com Pedro, trabalhador avulso. Ambos são de baixa renda. O casal possui 2 filhos, um com 7 anos e outro com 15 anos, sendo este inválido. Marina contribui há 2 anos e Pedro iniciou há 4 meses. Assinale a afirmativa correta.`,
    options: [
      `Pedro não possui a carência mínima para receber o benefício do salário-família.`,
      `Marina e Pedro não fazem jus ao salário-família por possuírem um filho maior de 14 anos.`,
      `Marina e Pedro têm direito ao benefício do salário-família, na proporção do respectivo número de filhos.`,
      `Pedro, na qualidade de trabalhador avulso, não possui direito ao benefício do salário-família.`
    ],
    answer: 2,
    explanation: `Gabarito OAB: C. O salário-família independe de carência (Art. 26, I), contempla empregado, doméstico e avulso de baixa renda, e alcança filhos até 14 anos OU inválidos de qualquer idade (ambos os pais segurados recebem as cotas).`
  },
  {
    id: `oab39-70`,
    source: `oab`,
    examLabel: `39º Exame OAB · Q70`,
    level: `level3`,
    topic: `pensao`,
    stem: `Henrique e Amanda foram casados por 30 anos. Em 02/03/2022, Amanda, segurada obrigatória do RGPS, veio a óbito. Henrique fez o requerimento de pensão por morte ao INSS no dia 02/05/2022. Segundo a Lei nº 8.213/91, Henrique terá direito ao benefício a partir:`,
    options: [
      `Do requerimento, já que foi requerido 60 dias após o óbito.`,
      `Do óbito, já que foi requerido em até 90 dias após o óbito.`,
      `Da decisão judicial, já que Henrique perdeu o prazo administrativo.`,
      `Do óbito, independentemente da data em que foi feito o requerimento.`
    ],
    answer: 1,
    explanation: `Gabarito OAB: B. De 02/03/2022 a 02/05/2022 decorreram cerca de 61 dias — portanto, dentro do prazo legal de 90 dias após o óbito (Art. 74, I, Lei 8.213/91), garantindo a DIB na data do óbito.`
  },
  {
    id: `oab40-69`,
    source: `oab`,
    examLabel: `40º Exame OAB · Q69`,
    level: `level3`,
    topic: `incapacidade`,
    stem: `José, mecânico, contando com 12 meses de contribuição, sofreu acidente de trabalho, tornando-se tetraplégico e completamente incapacitado para o trabalho. Diante dessas condições, assinale a afirmativa correta.`,
    options: [
      `José não terá direito à aposentadoria por incapacidade permanente, por não cumprir carência de 24 meses.`,
      `José, necessitando de assistência permanente, terá acrescido o valor em até 50%.`,
      `José, caso se recupere e volte a trabalhar voluntariamente, terá sua aposentadoria cancelada automaticamente, a partir da data do retorno.`,
      `José, sendo portador de doença pré-existente ao filiar-se, não terá direito ainda que haja progressão ou agravamento.`
    ],
    answer: 2,
    explanation: `Gabarito OAB: C. Art. 46 da Lei nº 8.213/1991: o aposentado por incapacidade permanente que retornar voluntariamente à atividade terá sua aposentadoria automaticamente cancelada a partir da data do retorno. (Erro da B: o adicional é de 25%, não 50%).`
  },
  {
    id: `oab40-70`,
    source: `oab`,
    examLabel: `40º Exame OAB · Q70`,
    level: `level3`,
    topic: `pensao`,
    stem: `Manoel é segurado de baixa renda, recolhido à prisão em regime fechado em 01/01/2022. Antes da prisão, recolheu 12 contribuições mensais e tem como único dependente o filho Maurício, de 19 anos. Sobre o auxílio-reclusão, assinale a correta.`,
    options: [
      `Maurício não faz jus ao benefício do auxílio-reclusão, uma vez que seu pai, Manoel, não cumpriu a carência de 24 meses.`,
      `Maurício, apesar da carência exigida cumprida, não faz jus por possuir mais de 18 anos.`,
      `Caso Manoel venha a exercer atividade em regime fechado, haverá perda do direito ao benefício.`,
      `O requerimento deve ser instruído com a certidão de nascimento, sem necessidade de certidão de recolhimento à prisão.`
    ],
    answer: 0,
    explanation: `Gabarito OAB: A. Desde a Lei nº 13.846/2019 (Art. 25, IV, Lei 8.213/91), o auxílio-reclusão passou a exigir carência de 24 contribuições mensais. Como Manoel recolheu apenas 12, não há direito.`
  },
  {
    id: `oab41-69`,
    source: `oab`,
    examLabel: `41º Exame OAB · Q69`,
    level: `level3`,
    topic: `segurados`,
    stem: `Humberto Alves, que sempre atuou como advogado autônomo, foi aprovado em concurso para a Advocacia-Geral da União, tomando posse em cargo efetivo em janeiro de 2023. Assinale a afirmativa correta.`,
    options: [
      `Humberto permanece vinculado ao RGPS como empregado, salvo opção por regime diverso.`,
      `Caso já ingresse com tempo e idade suficientes, poderá requerer imediatamente no regime a que estiver vinculado.`,
      `Na mudança de regime, não poderá computar os recolhimentos pretéritos como contribuinte individual.`,
      `Humberto, já na condição de servidor público federal, é automaticamente filiado ao regime próprio de previdência dos servidores federais.`
    ],
    answer: 3,
    explanation: `Gabarito OAB: D. Ao ingressar em cargo público de provimento efetivo da União, o servidor é automaticamente filiado ao RPPS federal (Art. 40 CF), sendo facultada a contagem recíproca do tempo anterior do RGPS.`
  },
  {
    id: `oab41-70`,
    source: `oab`,
    examLabel: `41º Exame OAB · Q70`,
    level: `level3`,
    topic: `incapacidade`,
    stem: `Em 2018, Antônio, empregado vinculado ao RGPS, sofreu acidente de trânsito voltando para casa. Após dois anos afastado, recebeu alta previdenciária e retornou ao trabalho, mas apresenta sequelas que reduzem sua capacidade laborativa. Qual benefício poderá receber após a alta?`,
    options: [
      `Auxílio-acidente.`,
      `Benefício por incapacidade temporária.`,
      `Pecúlio previdenciário.`,
      `Abono de permanência em serviço.`
    ],
    answer: 0,
    explanation: `Gabarito OAB: A. Art. 86 da Lei 8.213/91: o auxílio-acidente é devido como indenização ao segurado quando, após consolidação das lesões decorrentes de acidente de qualquer natureza, resultarem sequelas que reduzam a capacidade para o trabalho habitual.`
  },
  {
    id: `oab42-69`,
    source: `oab`,
    examLabel: `42º Exame OAB · Q69`,
    level: `level3`,
    topic: `pensao`,
    stem: `Jorge, segurado obrigatório do RGPS, reside com sua mãe, Francisca, e sua filha, Helena, estudante de 19 anos. O emprego de Jorge é o único sustento da casa. Após seu falecimento, ambas ingressam com pedido de pensão por morte. Assinale a afirmativa correta.`,
    options: [
      `Somente Helena faz jus à pensão por morte.`,
      `Helena faz jus à pensão por morte, sendo necessária a comprovação de dependência econômica.`,
      `Helena e Francisca fazem jus à pensão por morte, independentemente da comprovação de dependência econômica.`,
      `Somente Francisca faz jus à pensão por morte, sendo necessária a comprovação de dependência econômica.`
    ],
    answer: 0,
    explanation: `Gabarito OAB: A. Helena (filha menor de 21 anos) é dependente de 1ª classe (dependência presumida). A existência de dependente de qualquer classe exclui do direito às prestações os das classes seguintes (Art. 16, § 1º), excluindo a mãe Francisca (2ª classe).`
  },
  {
    id: `oab42-70`,
    source: `oab`,
    examLabel: `42º Exame OAB · Q70`,
    level: `level3`,
    topic: `incapacidade`,
    stem: `Antônio recebe aposentadoria por incapacidade permanente e, por necessitar da assistência permanente de outra pessoa, seu benefício foi acrescido de 25%. Em relação a esse acréscimo, assinale a afirmativa correta.`,
    options: [
      `Será incorporado ao valor da pensão, com a morte do aposentado.`,
      `Deverá ser recalculado, quando o benefício que lhe deu origem for reajustado.`,
      `Não será devido, quando o valor da aposentadoria atingir o limite máximo legal.`,
      `É devido ao segurado que recebe auxílio por incapacidade temporária e necessita de assistência.`
    ],
    answer: 1,
    explanation: `Gabarito OAB: B. Art. 45, parágrafo único, da Lei 8.213/91: o acréscimo de 25% é devido ainda que ultrapasse o teto, é recalculado quando o benefício for reajustado, e cessa com a morte do aposentado (não se incorpora à pensão).`
  },
  {
    id: `oab43-69`,
    source: `oab`,
    examLabel: `43º Exame OAB · Q69`,
    level: `level3`,
    topic: `incapacidade`,
    stem: `Maria, empregada doméstica desde 1990, sofreu acidente no deslocamento para o trabalho ao cair na saída do ônibus. Procura orientação jurídica sobre o direito a benefício previdenciário.`,
    options: [
      `O direito não é reconhecido, pois domésticos não são cobertos pela Previdência.`,
      `Sobre o afastamento do trabalho, sendo superior a 15 dias consecutivos, haverá direito ao benefício previdenciário por incapacidade temporária.`,
      `O benefício deve ser requerido de imediato pelo sítio eletrônico do INSS.`,
      `Se a incapacidade for inferior a 30 dias, não haverá qualquer direito subjetivo.`
    ],
    answer: 1,
    explanation: `Gabarito OAB: B. O acidente de trajeto é equiparado a acidente de trabalho (inclusive para a doméstica após a LC 150/2015). Sendo a incapacidade superior a 15 dias consecutivos, cabe o auxílio por incapacidade temporária (pago pelo INSS desde o 1º dia ao doméstico).`
  },
  {
    id: `oab43-70`,
    source: `oab`,
    examLabel: `43º Exame OAB · Q70`,
    level: `level3`,
    topic: `pensao`,
    stem: `Lucas, segurado obrigatório do RGPS, foi recolhido à prisão em regime fechado em 1º/01/2023, tendo contribuído previamente por 24 meses. Sobre a hipótese, assinale a afirmativa correta.`,
    options: [
      `O auxílio-reclusão é destinado ao segurado que foi preso, para que ele não fique desamparado.`,
      `Os dependentes de Lucas fazem jus ao auxílio-reclusão, mesmo que o segurado preso não seja de baixa renda.`,
      `A cônjuge de Lucas não poderá acumular o auxílio por incapacidade temporária que hoje recebe com o auxílio-reclusão do marido.`,
      `O exercício de atividade remunerada do segurado recluso, em cumprimento de pena em regime fechado, não acarreta a perda do direito ao recebimento do auxílio-reclusão para seus dependentes.`
    ],
    answer: 3,
    explanation: `Gabarito OAB: D. Previsão expressa do art. 80, § 7º, da Lei nº 8.213/1991: o exercício de atividade remunerada do segurado recluso em regime fechado não retira dos dependentes o direito ao auxílio-reclusão.`
  },
  {
    id: `oab44-69`,
    source: `oab`,
    examLabel: `44º Exame OAB · Q69`,
    level: `level3`,
    topic: `incapacidade`,
    stem: `Manoel, mecânico de manutenção, após acidente laboral, recebeu auxílio por incapacidade temporária por 2 anos e foi encaminhado à reabilitação profissional com indicação de prótese e fisioterapia. Assinale a correta.`,
    options: [
      `No seu processo de reabilitação profissional está incluído o transporte, quando necessário.`,
      `Manoel poderia se recusar a fazer a reabilitação, pois a lei não a indica como etapa obrigatória.`,
      `A reabilitação permitirá retorno à atividade remunerada, com estabilidade provisória de 5 anos.`,
      `A reabilitação não compreende o fornecimento de aparelhos de prótese e órtese.`
    ],
    answer: 0,
    explanation: `Gabarito OAB: A. Art. 89 da Lei 8.213/91: a habilitação e a reabilitação profissional são obrigatórias e compreendem fornecimento de próteses, órteses, auxílio para locomoção e transporte do acidentado quando necessário.`
  },
  {
    id: `oab44-70`,
    source: `oab`,
    examLabel: `44º Exame OAB · Q70`,
    level: `level3`,
    topic: `segurados`,
    stem: `Humberto Alves, profissional liberal, desempenha atividade de eletricista autônomo prestando serviços a diversos clientes pessoas físicas, mediante remuneração e sem relação de emprego. Assinale a correta.`,
    options: [
      `Ele é segurado obrigatório do Regime Geral de Previdência Social.`,
      `Ele não poderá obter aposentadoria por idade ou por incapacidade permanente.`,
      `Ele, por não possuir vínculo de emprego, é dispensado de recolhimentos previdenciários.`,
      `Ele se qualifica como segurado trabalhador avulso do RGPS.`
    ],
    answer: 0,
    explanation: `Gabarito OAB: A. Quem presta serviço por conta própria de natureza urbana ou rural, em caráter eventual e sem relação de emprego, é segurado obrigatório na categoria de contribuinte individual (Art. 11, V, "g" e "h").`
  },
  {
    id: `oab45-69`,
    source: `oab`,
    examLabel: `45º Exame OAB · Q69`,
    level: `level3`,
    topic: `segurados`,
    stem: `Joana Silva, empregada doméstica por cinco anos consecutivos, é demitida por justa causa. Seis meses após o desligamento, sofre acidente de trânsito, ficando incapacitada permanentemente para qualquer atividade. Assinale a correta.`,
    options: [
      `Joana poderá obter o benefício previdenciário de aposentadoria por incapacidade permanente.`,
      `Joana não possui direito a qualquer prestação previdenciária, haja vista a justa causa.`,
      `Joana somente pode obter benefício caso comprove recolhimentos como facultativa.`,
      `Joana somente pode obter o benefício se o acidente tiver ocorrido no prazo de três meses após a demissão.`
    ],
    answer: 0,
    explanation: `Gabarito OAB: A. A dispensa por justa causa não elimina o período de graça de 12 meses (Art. 15, II). Como o acidente ocorreu 6 meses após a saída, Joana mantinha qualidade de segurada e o acidente dispensa carência.`
  },
  {
    id: `oab45-70`,
    source: `oab`,
    examLabel: `45º Exame OAB · Q70`,
    level: `level3`,
    topic: `incapacidade`,
    stem: `Sílvia Lima, empregada, desempenha entregas externas. Ao retornar ao posto de trabalho foi atingida por veículo em alta velocidade, ficando 1 ano em benefício por incapacidade temporária e recuperando-se plenamente para suas atividades. Assinale a correta.`,
    options: [
      `Ela poderá se aposentar por incapacidade permanente.`,
      `Ela tem direito ao auxílio-acidente após o retorno às atividades.`,
      `Ela, durante o afastamento, deve continuar a receber salários normalmente.`,
      `Ela, após o retorno à sua atividade, gozará de estabilidade provisória de 12 meses no emprego.`
    ],
    answer: 3,
    explanation: `Gabarito OAB: D. Como houve recuperação plena (sem sequela permanente), não cabe auxílio-acidente nem incapacidade permanente; porém, por ser acidente de trabalho com afastamento >15 dias e percepção do benefício acidentário, aplica-se a estabilidade de 12 meses do art. 118 da Lei 8.213/91.`
  },
  {
    id: `oab46-69`,
    source: `oab`,
    examLabel: `46º Exame OAB · Q69`,
    level: `level3`,
    topic: `ec103`,
    stem: `Antônio José, segurado obrigatório do RGPS, completou 65 anos de idade após 30 anos ininterruptos de atividade remunerada como segurado empregado. Assinale a orientação correta sobre sua aposentadoria.`,
    options: [
      `Antônio não possui carência para fins de aposentadoria.`,
      `Antônio já possui idade e carência para fins de aposentadoria.`,
      `Antônio somente poderia se aposentar após 35 anos de contribuição.`,
      `Antônio não possui idade mínima na forma fixada pela Constituição.`
    ],
    answer: 1,
    explanation: `Gabarito OAB: B. Tanto na regra permanente (65 anos + 20 anos de contribuição + 180 meses de carência) quanto nas regras anteriores, Antônio já cumpre com folga a idade mínima (65), o tempo de contribuição (30 anos) e a carência (360 contribuições > 180).`
  },
  {
    id: `oab46-70`,
    source: `oab`,
    examLabel: `46º Exame OAB · Q70`,
    level: `level3`,
    topic: `incapacidade`,
    stem: `Manuela Dias, empregada doméstica, sofreu acidente de trabalho durante afazeres na residência da empregadora, gerando incapacidade temporária. Assinale a orientação correta.`,
    options: [
      `Manuela poderá usufruir de benefício previdenciário por incapacidade temporária, ainda que possua menos de 12 contribuições mensais.`,
      `O acidente de trabalho somente será reconhecido caso haja incapacidade mínima de seis meses.`,
      `A conexão da incapacidade com o trabalho nunca poderá ser aferida com aplicação do NTEP.`,
      `A incapacidade nunca poderia ser decorrente de doenças, pois o acidente é sempre súbito.`
    ],
    answer: 0,
    explanation: `Gabarito OAB: A. Os benefícios por incapacidade decorrentes de acidente de qualquer natureza ou de trabalho são isentos de carência (Art. 26, II, Lei 8.213/91), sendo aplicáveis ao empregado doméstico.`
  },
  {
    id: `oab47-69`,
    source: `oab`,
    examLabel: `47º Exame OAB · Q69`,
    level: `level3`,
    topic: `incapacidade`,
    stem: `Manuel Luz, profissional autônomo regular perante a Previdência, sofreu acidente no final de semana praticando esportes, sem conexão com sua atividade remunerada, ficando afastado por no mínimo um ano. Assinale a correta.`,
    options: [
      `Manuel poderá obter auxílio-acidente se a incapacidade ultrapassar 30 dias.`,
      `O benefício de incapacidade temporária poderá ser concedido a Manuel, independentemente de comprovação de carência, que é dispensada nesse caso hipotético.`,
      `Manuel poderá obter aposentadoria por incapacidade permanente, pois afastamento superior a 1 ano presume invalidez.`,
      `Manuel não terá direito a qualquer prestação, pois o acidente não tem conexão com o trabalho.`
    ],
    answer: 1,
    explanation: `Gabarito OAB: B. O Art. 26, II, da Lei nº 8.213/1991 dispensa carência para acidente de QUALQUER natureza ou causa (não apenas acidente de trabalho). Além disso, CI não tem direito a auxílio-acidente.`
  },
  {
    id: `oab47-70`,
    source: `oab`,
    examLabel: `47º Exame OAB · Q70`,
    level: `level3`,
    topic: `segurados`,
    stem: `Jorge Almeida, servidor público federal vinculado a RPPS, procura orientação quanto a uma possível nova filiação ao RGPS. Assinale a afirmativa correta.`,
    options: [
      `Jorge, caso manifeste expressamente a vontade, poderá ser segurado facultativo do RGPS.`,
      `Jorge, em hipótese alguma, poderá filiar-se ao RGPS simultaneamente ao RPPS.`,
      `Jorge poderá filiar-se ao RGPS na condição de empregador doméstico.`,
      `Jorge, caso desempenhe atividade remunerada lícita, concomitantemente ao seu cargo público federal, poderá ser filiado como segurado obrigatório do RGPS.`
    ],
    answer: 3,
    explanation: `Gabarito OAB: D. Servidor vinculado a RPPS é vedado como segurado facultativo no RGPS (§ 5º art. 201 CF), mas se exercer atividade remunerada lícita concomitante abrangida pelo RGPS (ex: professor particular, médico autônomo), sua filiação como segurado obrigatório é perfeitamente permitida e exigida.`
  },

  // --- 30 EXERCÍCIOS DE REVISÃO ---
  {
    id: `rev-01`,
    source: `revisao`,
    examLabel: `Revisão · Q01`,
    level: `level1`,
    topic: `maternidade`,
    stem: `Sobre o salário-família no RGPS, assinale a alternativa correta.`,
    options: [
      `O benefício exige carência de 12 contribuições mensais, dispensada apenas em caso de acidente.`,
      `O contribuinte individual e o segurado especial fazem jus ao benefício, desde que comprovem baixa renda.`,
      `É devido ao empregado urbano, rural e doméstico e ao trabalhador avulso, independentemente de carência.`,
      `O valor da cota é proporcional à remuneração, reduzindo-se à metade quando o segurado se aproxima do teto.`,
      `É devido apenas ao segurado cuja remuneração mensal seja inferior a um salário mínimo.`
    ],
    answer: 2,
    explanation: `O rol do art. 65 da Lei 8.213 é taxativo: empregado (urbano, rural, doméstico), avulso e aposentados específicos. Contribuinte individual, especial e facultativo estão fora. Carência zero e valor de cota fixa.`
  },
  {
    id: `rev-02`,
    source: `revisao`,
    examLabel: `Revisão · Q02`,
    level: `level2`,
    topic: `maternidade`,
    stem: `Segurado empregado, com três filhos de 6, 9 e 13 anos, recebeu em janeiro de 2026 remuneração de R$ 1.950,00 e, em fevereiro, por horas extras, R$ 2.050,00. Considerando o teto de R$ 1.980,38 (Portaria MPS/MF nº 13/2026), é correto afirmar que o segurado:`,
    options: [
      `mantém as três cotas nos dois meses, pois a cota já incorporou ao patrimônio jurídico.`,
      `recebe três cotas em janeiro (R$ 202,62) e nenhuma cota em fevereiro, podendo voltar a recebê-las no mês seguinte se a remuneração retornar ao limite.`,
      `recebe, em fevereiro, cotas reduzidas proporcionalmente ao excedente.`,
      `perde definitivamente o direito, somente o readquirindo após 12 contribuições.`,
      `mantém apenas duas cotas em fevereiro, pela regra do escalonamento por faixa.`
    ],
    answer: 1,
    explanation: `Sistema "tudo ou nada" mensal: R$ 1.950,00 está abaixo de R$ 1.980,38 (3 × R$ 67,54 = R$ 202,62); R$ 2.050,00 ultrapassa o teto e o direito desaparece naquele mês, sem proporção e sem perda definitiva.`
  },
  {
    id: `rev-03`,
    source: `revisao`,
    examLabel: `Revisão · Q03`,
    level: `level1`,
    topic: `maternidade`,
    stem: `Empregada doméstica, com filho de 5 anos, requer salário-família. Sobre a comprovação exigida para a manutenção do benefício, assinale a correta.`,
    options: [
      `A empregada doméstica está dispensada do atestado de vacinação e da comprovação de frequência escolar, bastando a certidão de nascimento do filho.`,
      `Deve apresentar atestado de vacinação anual e comprovação semestral de frequência escolar, sob pena de indeferimento imediato.`,
      `A ausência dos documentos gera suspensão, mas os valores bloqueados são sempre pagos retroativamente.`,
      `A comprovação de frequência escolar é exigida dos 4 aos 18 anos de idade.`,
      `A apresentação dos documentos é anual e única, não havendo hipótese de suspensão após a concessão inicial.`
    ],
    answer: 0,
    explanation: `Para o doméstico, a certidão de nascimento é a única exigência legal (Art. 67 da Lei 8.213). Para os demais elegíveis: frequência escolar dos 4 aos 14 anos (semestral) e vacinação até os 6 anos (anual).`
  },
  {
    id: `rev-04`,
    source: `revisao`,
    examLabel: `Revisão · Q04`,
    level: `level1`,
    topic: `pensao`,
    stem: `Segurado empregado, com 30 contribuições mensais, média salarial de R$ 1.500,00 nos últimos 12 meses, possui dois filhos menores. Foi preso em flagrante e cumpre pena em regime semiaberto. Sua família requer auxílio-reclusão. É correto afirmar que:`,
    options: [
      `o benefício é devido, pois estão presentes a baixa renda, a carência e a qualidade de segurado.`,
      `o benefício é devido em valor equivalente a um salário mínimo, rateado entre os dependentes.`,
      `o benefício é indevido, pois a reforma de 2019 restringiu o auxílio-reclusão ao regime fechado.`,
      `o benefício é devido apenas se comprovada a dependência econômica absoluta dos filhos.`,
      `o benefício é devido em 50%, proporcionalmente ao regime de cumprimento da pena.`
    ],
    answer: 2,
    explanation: `A EC 103/2019 (art. 27, § 1º) e a Lei nº 13.846/2019 restringiram o auxílio-reclusão exclusivamente ao regime fechado. Semiaberto e aberto não geram mais o benefício.`
  },
  {
    id: `rev-05`,
    source: `revisao`,
    examLabel: `Revisão · Q05`,
    level: `level2`,
    topic: `pensao`,
    stem: `Segurado desempregado, com 26 contribuições, sem salários de contribuição nos 12 meses anteriores à prisão, foi recolhido ao regime fechado. Analise: I. A renda apurada será R$ 0,00 (Tema 896/STJ), enquadrando-o como baixa renda. II. Valor de 1 SM rateado. III. Trabalho remunerado no presídio cancela o benefício. IV. Aposentadoria ativa bloqueia. Estão corretas apenas:`,
    options: [
      `I e II.`,
      `I, II e III.`,
      `I, II e IV.`,
      `II e IV.`,
      `I, III e IV.`
    ],
    answer: 2,
    explanation: `Corretas: I (Tema 896/STJ), II (1 SM rateado) e IV (manutenção de remuneração ou benefício ativo bloqueia). III é falsa: trabalho remunerado dentro do presídio não cancela o benefício familiar.`
  },
  {
    id: `rev-06`,
    source: `revisao`,
    examLabel: `Revisão · Q06`,
    level: `level2`,
    topic: `pensao`,
    stem: `Em abril de 2026, segurado de baixa renda, com 40 contribuições, foi preso em regime fechado por integrar organização criminosa ultraviolenta. A família requer auxílio-reclusão. À luz da lei vigente:`,
    options: [
      `o benefício é devido, pois a natureza do crime não pode prejudicar terceiros de boa-fé.`,
      `o benefício é indevido, por vedação legal objetiva, aplicável às prisões posteriores à vigência da lei, havendo crítica doutrinária à luz do princípio da intranscendência da pena.`,
      `o benefício é devido em percentual reduzido, em razão da gravidade do delito.`,
      `o benefício é indevido, salvo se a família comprovar miserabilidade absoluta.`,
      `a vedação se aplica retroativamente a todas as prisões anteriores à lei.`
    ],
    answer: 1,
    explanation: `Vedação objetiva da lei antifacção (março/2026): organização criminosa ultraviolenta, milícia privada e grupo paramilitar. Aplica-se às prisões posteriores à vigência, sofrendo crítica doutrinária com base no art. 5º, XLV, CF.`
  },
  {
    id: `rev-07`,
    source: `revisao`,
    examLabel: `Revisão · Q07`,
    level: `level1`,
    topic: `ec103`,
    stem: `Sobre a aposentadoria programada na regra permanente do RGPS (art. 19 da EC 103/2019), assinale a alternativa correta.`,
    options: [
      `Homem: 65 anos de idade, 15 anos de contribuição e carência de 180 contribuições.`,
      `Mulher: 62 anos de idade, 15 anos de contribuição, com carência de 180 contribuições mensais.`,
      `Homem: 65 anos e 20 anos de contribuição; mulher: 62 anos e 15 anos, admitida a contagem de tempo fictício.`,
      `Mulher: 60 anos de idade e 15 anos de contribuição, com carência de 120 contribuições.`,
      `Homem: 65 anos e 20 anos de contribuição, dispensada a carência.`
    ],
    answer: 1,
    explanation: `Regra permanente: 65 anos e 20 anos de contribuição (homem) e 62 anos e 15 anos de contribuição (mulher), sempre com carência de 180 contribuições e vedado tempo fictício.`
  },
  {
    id: `rev-08`,
    source: `revisao`,
    examLabel: `Revisão · Q08`,
    level: `level1`,
    topic: `ec103`,
    stem: `Sobre a aplicação da EC 103/2019: I. Requisitos completos antes de 13/11/2019 geram direito adquirido. II. Filiados antes sem requisitos completos vão para a transição. III. Filiados após 13/11/2019 seguem apenas a regra permanente. IV. A fotografia de 13/11/2019 é imutável no pedágio de 50%. Estão corretas:`,
    options: [
      `I e II, apenas.`,
      `I, II e III, apenas.`,
      `II e III, apenas.`,
      `I, II, III e IV.`,
      `III e IV, apenas.`
    ],
    answer: 3,
    explanation: `Todas as quatro afirmações estão corretas, retratando as três margens temporais da Reforma da Previdência e a imutabilidade do marco temporal de 13/11/2019 no pedágio de 50%.`
  },
  {
    id: `rev-09`,
    source: `revisao`,
    examLabel: `Revisão · Q09`,
    level: `level2`,
    topic: `ec103`,
    stem: `Em 2026, um segurado homem, filiado ao RGPS antes da reforma, conta com exatamente 35 anos de contribuição e deseja aposentar-se pela regra de transição por pontos (art. 15 da EC 103/2019). Para tanto, deverá comprovar, em 2026:`,
    options: [
      `96 pontos, exigência original da emenda.`,
      `100 pontos, limite máximo da progressão.`,
      `103 pontos, exigência do ano, que sobe 1 ponto por ano até o limite de 105.`,
      `105 pontos, limite máximo já atingido.`,
      `101 pontos, pois a progressão se encerra em 2026.`
    ],
    answer: 2,
    explanation: `A regra começou em 96 pontos para homens em 2019 e soma 1 ponto por ano: em 2026 exige 103 pontos (atingirá o teto de 105 pontos em 2028), mantido o mínimo de 35 anos de contribuição.`
  },
  {
    id: `rev-10`,
    source: `revisao`,
    examLabel: `Revisão · Q10`,
    level: `level2`,
    topic: `ec103`,
    stem: `Jurema, filiada antes da reforma, tem, em 2026, 58 anos de idade e 30 anos de contribuição. Comparando as regras de transição por pontos e por idade progressiva, é correto afirmar que:`,
    options: [
      `pela regra dos pontos ela se aposenta em 2029, aos 61 anos, e pela idade progressiva em 2031, aos 63.`,
      `pela regra dos pontos ela se aposenta em 2031, aos 63 anos, e pela idade progressiva em 2029, aos 61.`,
      `as duas regras se completam no mesmo ano, pois ambas partem dos mesmos 30 anos.`,
      `pela idade progressiva ela jamais se aposentaria.`,
      `ela já tem direito adquirido, pois soma mais de 85 pontos.`
    ],
    answer: 1,
    explanation: `Pelos pontos: tem 88 em 2026 (exige 93), igualando em 2031 (98 = 98) aos 63 anos. Pela idade progressiva: exige 59a6m em 2026 e sobe 6 meses/ano; ela alcança 61 anos em 2029 (exigência 61), 2 anos antes!`
  },
  {
    id: `rev-11`,
    source: `revisao`,
    examLabel: `Revisão · Q11`,
    level: `level2`,
    topic: `ec103`,
    stem: `Sobre os pedágios de 50% e 100%: I. Pedágio 50% exige >33H / >28M em 13/11/2019 e não exige idade mínima. II. Pedágio 50% é o único que mantém fator previdenciário. III. Pedágio 100% exige 60H/57M e garante integralidade da média. IV. Pedágio 100% calcula em 60% + 2%/ano. Estão corretas apenas:`,
    options: [
      `I e II.`,
      `I, II e III.`,
      `I, III e IV.`,
      `II, III e IV.`,
      `III e IV.`
    ],
    answer: 1,
    explanation: `I, II e III estão corretas. IV é falsa: o pedágio de 100% paga 100% da média salarial integral, não aplicando a fórmula redutora de 60% + 2%.`
  },
  {
    id: `rev-12`,
    source: `revisao`,
    examLabel: `Revisão · Q12`,
    level: `level2`,
    topic: `ec103`,
    stem: `Sobre aposentadoria rural e híbrida: I. Especial aposenta aos 60H/55M com 180 meses rurais. II. Prova exclusivamente testemunhal é suficiente. III. Híbrida reduz a idade em 5 anos. IV. A ordem rural/urbano não interfere na híbrida. Corretas apenas:`,
    options: [
      `I e II.`,
      `I e IV.`,
      `II e III.`,
      `I, II e IV.`,
      `III e IV.`
    ],
    answer: 1,
    explanation: `I e IV corretas. II é falsa (Súmula 149/STJ exige início de prova material). III é falsa (a híbrida cobra a idade urbana cheia de 65H/62M).`
  },
  {
    id: `rev-13`,
    source: `revisao`,
    examLabel: `Revisão · Q13`,
    level: `level1`,
    topic: `pensao`,
    stem: `Sobre a pensão por morte no RGPS, assinale a alternativa correta.`,
    options: [
      `Exige carência mínima de 18 contribuições mensais.`,
      `A existência de dependentes da primeira classe exclui o direito das classes seguintes, sendo presumida a dependência do cônjuge e comprovada a dos pais e irmãos.`,
      `O irmão inválido maior de 21 anos não é beneficiário em nenhuma hipótese.`,
      `O companheiro em união estável deve comprovar dependência econômica para habilitar-se.`,
      `A morte presumida não gera direito à pensão, por ausência de fato gerador certo.`
    ],
    answer: 1,
    explanation: `A pensão não tem carência (exige qualidade de segurado, óbito e dependência). A 1ª classe (com dependência presumida) exclui as classes 2 e 3 (que exigem prova da dependência econômica).`
  },
  {
    id: `rev-14`,
    source: `revisao`,
    examLabel: `Revisão · Q14`,
    level: `level2`,
    topic: `pensao`,
    stem: `Segurado aposentado faleceu, deixando aposentadoria de R$ 3.000,00, cônjuge e um filho de 15 anos. Quando o filho completar 21 anos, o valor da pensão:`,
    options: [
      `permanece em R$ 2.100,00, pois a cota do filho é redistribuída ao cônjuge.`,
      `cai para R$ 1.500,00, correspondente a 50% do valor original.`,
      `cai para R$ 1.800,00, pois a cota de 10% do dependente que cessa não é redistribuída.`,
      `cai para R$ 1.200,00, em razão do recálculo pela tábua de mortalidade.`,
      `é extinta, pois o cônjuge só mantém a pensão enquanto houver filho menor.`
    ],
    answer: 2,
    explanation: `Cota familiar de 50% + 10% cônjuge + 10% filho = 70% (R$ 2.100,00). Quando o filho completa 21 anos, sua cota de 10% cessa sem redistribuição, caindo para 60% (R$ 1.800,00).`
  },
  {
    id: `rev-15`,
    source: `revisao`,
    examLabel: `Revisão · Q15`,
    level: `level2`,
    topic: `pensao`,
    stem: `Segurado com aposentadoria de R$ 3.000,00 falece deixando cônjuge e cinco filhos menores. Sobre a aplicação das cotas da EC 103/2019, é correto afirmar que:`,
    options: [
      `o benefício inicial é de R$ 3.000,00, pois a soma de 110% é limitada ao teto de 100%; com a saída do filho mais velho, o valor permanece em R$ 3.000,00, e só diminui quando restarem quatro dependentes.`,
      `o benefício inicial é de R$ 3.300,00, pois não há teto de cotas.`,
      `o benefício inicial é de R$ 2.700,00 e cai para R$ 2.400,00 a cada saída de filho.`,
      `o valor é reduzido proporcionalmente a cada aniversário de 21 anos, desde a primeira cessação.`,
      `as cotas dos filhos que cessam são redistribuídas entre os remanescentes.`
    ],
    answer: 0,
    explanation: `50% + 6×10% = 110%, limitado ao teto de 100% (R$ 3.000). A primeira saída reduz o teórico para 100% (ainda R$ 3.000); a redução financeira só aparece quando restarem 4 dependentes (50% + 40% = 90% = R$ 2.700).`
  },
  {
    id: `rev-16`,
    source: `revisao`,
    examLabel: `Revisão · Q16`,
    level: `level2`,
    topic: `pensao`,
    stem: `Segurado faleceu deixando companheira com quem mantinha união estável há 1 ano e 6 meses, tendo o falecido vertido 10 contribuições mensais. A causa da morte foi acidente de qualquer natureza. A duração da pensão será de:`,
    options: [
      `4 meses, pois não houve 2 anos de união nem 18 contribuições.`,
      `4 meses, independentemente da causa da morte.`,
      `3 anos, pela idade da companheira, se ela tiver menos de 22 anos.`,
      `prazo variável definido pela tabela de idades, pois o acidente afasta as duas exigências prévias.`,
      `prazo vitalício, por se tratar de morte acidental.`
    ],
    answer: 3,
    explanation: `A limitação de 4 meses (<18 contribuições ou <2 anos de união) é afastada nos casos de óbito por acidente de qualquer natureza ou doença profissional/do trabalho, aplicando-se diretamente a tabela etária.`
  },
  {
    id: `rev-17`,
    source: `revisao`,
    examLabel: `Revisão · Q17`,
    level: `level2`,
    topic: `pensao`,
    stem: `Sobre o não nascimento da pensão: I. Homicídio doloso exige trânsito em julgado. II. Morte por imprudência também impede. III. Simulação/fraude judicialmente comprovada obsta. IV. Duas relações simultâneas não geram rateio (Tema 529/STF). Corretas apenas:`,
    options: [
      `I e III.`,
      `I, II e III.`,
      `I, III e IV.`,
      `II, III e IV.`,
      `I e IV.`
    ],
    answer: 2,
    explanation: `I, III e IV estão corretas. II é falsa: apenas o homicídio doloso (com trânsito em julgado) afasta o direito à pensão; morte culposa (imprudência/negligência) não gera a perda.`
  },
  {
    id: `rev-18`,
    source: `revisao`,
    examLabel: `Revisão · Q18`,
    level: `level2`,
    topic: `maternidade`,
    stem: `Sobre a carência do salário-maternidade após a decisão do STF na ADI 2.110/DF, assinale a alternativa correta.`,
    options: [
      `Permanece a exigência de 10 contribuições para a contribuinte individual e a facultativa.`,
      `A carência foi reduzida à metade para todas as categorias, exigindo-se 5 contribuições.`,
      `Para a empregada, o benefício independe de contribuição; para as demais categorias, basta uma única contribuição anterior ao evento gerador.`,
      `A empregada doméstica continua sujeita a 10 contribuições, por força de lei especial.`,
      `A decisão alcança apenas as seguradas urbanas, mantendo-se a exigência para a segurada especial.`
    ],
    answer: 2,
    explanation: `Na ADI 2.110/DF, o STF declarou inconstitucional a exigência de 10 contribuições para contribuinte individual, facultativa e segurada especial. Empregada/doméstica/avulsa independem de carência; as demais precisam de apenas 1 contribuição prévia.`
  },
  {
    id: `rev-19`,
    source: `revisao`,
    examLabel: `Revisão · Q19`,
    level: `level1`,
    topic: `maternidade`,
    stem: `Sobre a renda mensal do salário-maternidade, assinale a alternativa correta.`,
    options: [
      `Para a empregada doméstica, corresponde à média dos 12 últimos salários de contribuição.`,
      `Para a segurada especial, corresponde a 1/12 do valor sobre o qual incidiu sua última contribuição anual.`,
      `Para a contribuinte individual, corresponde a 1/12 da soma dos 12 últimos salários de contribuição.`,
      `Para a empregada, corresponde a 91% do salário de benefício.`,
      `O valor global poderá ser inferior a um salário mínimo quando houver atividades concomitantes.`
    ],
    answer: 1,
    explanation: `Na redação legal/regulamentar do gabarito: segurada especial equivale a 1/12 da última contribuição anual (garantido 1 SM). Cuidado: para CI/facultativa/desempregada, a apuração dos 12 últimos salários se dá dentro de um período máximo de 15 meses (por isso a opção C ficou incompleta). Empregada recebe remuneração integral.`
  },
  {
    id: `rev-20`,
    source: `revisao`,
    examLabel: `Revisão · Q20`,
    level: `level1`,
    topic: `maternidade`,
    stem: `Sobre o salário-maternidade nas hipóteses de adoção e de aborto não criminoso, assinale a alternativa correta.`,
    options: [
      `Na adoção, o benefício é devido por 120 dias, aplicável a crianças de até 12 anos, pago diretamente pelo INSS, vedada a concessão a mais de um segurado pelo mesmo processo de adoção, ressalvado o direito da mãe biológica.`,
      `Na adoção, o benefício é devido por 60 dias quando a criança tiver mais de 6 anos.`,
      `Na adoção de dois irmãos na mesma data, são devidos dois salários-maternidade, equiparando-se a gêmeos.`,
      `O aborto não criminoso gera benefício de 30 dias, independentemente de atestado médico.`,
      `Na adoção, o benefício é pago pela empresa empregadora, com posterior compensação junto ao INSS.`
    ],
    answer: 0,
    explanation: `Adoção: 120 dias para crianças até 12 anos, pago diretamente pelo INSS (inclusive para empregada), com unicidade de benefício por processo de adoção (mesmo múltiplos irmãos). Aborto não criminoso: 14 dias com atestado.`
  },
  {
    id: `rev-21`,
    source: `revisao`,
    examLabel: `Revisão · Q21`,
    level: `level2`,
    topic: `maternidade`,
    stem: `Sobre decisões recentes e acumulação do salário-maternidade: I. UTI > 2 semanas adia 120 dias para alta (ADI 6327). II. Incide contribuição patronal sobre salário-maternidade. III. Auxílio temporário suspende para pagar maternidade. IV. Morte da segurada transfere ao cônjuge segurado. Corretas apenas:`,
    options: [
      `I, II e III.`,
      `I, III e IV.`,
      `II e IV.`,
      `I e II.`,
      `III e IV.`
    ],
    answer: 1,
    explanation: `I, III e IV corretas. II é falsa: no RE 576.967, o STF declarou inconstitucional a incidência de contribuição previdenciária patronal sobre o salário-maternidade.`
  },
  {
    id: `rev-22`,
    source: `revisao`,
    examLabel: `Revisão · Q22`,
    level: `level1`,
    topic: `incapacidade`,
    stem: `Segurado empregado, com 8 contribuições mensais, ficou incapacitado para o seu trabalho por 40 dias consecutivos em razão de doença comum. É correto afirmar que:`,
    options: [
      `terá direito ao auxílio por incapacidade temporária, pois a carência é de 6 contribuições.`,
      `não terá direito ao benefício, pois não cumpriu a carência de 12 contribuições, exigida salvo nos casos de acidente ou doença do trabalho.`,
      `terá direito ao benefício, pois a incapacidade superior a 15 dias afasta a carência.`,
      `terá direito à aposentadoria por incapacidade permanente, pela fungibilidade previdenciária.`,
      `não terá direito, pois a incapacidade deve perdurar por mais de 30 dias.`
    ],
    answer: 1,
    explanation: `Art. 59 e art. 25, I, da Lei 8.213/91: doença comum exige carência mínima de 12 contribuições mensais e incapacidade superior a 15 dias. Como tem apenas 8 contribuições e não foi acidente/doença grave, não há direito.`
  },
  {
    id: `rev-23`,
    source: `revisao`,
    examLabel: `Revisão · Q23`,
    level: `level1`,
    topic: `incapacidade`,
    stem: `Empregado celetista afastado por incapacidade temporária por 45 dias. Sobre o custeio do período:`,
    options: [
      `o INSS paga desde o primeiro dia, cabendo à empresa apenas complementar.`,
      `a empresa paga os primeiros 15 dias e o INSS assume a partir do 16º dia.`,
      `a empresa paga os primeiros 30 dias, independentemente do afastamento.`,
      `o INSS paga integralmente e a empresa nada adianta, em qualquer hipótese.`,
      `o INSS paga desde o primeiro dia, pois o benefício independe de o segurado ser empregado.`
    ],
    answer: 1,
    explanation: `Para o empregado celetista, a empresa paga os 15 primeiros dias de afastamento e o INSS assume a partir do 16º dia. Os demais segurados (doméstico, CI, avulso, etc.) recebem do INSS desde o 1º dia.`
  },
  {
    id: `rev-24`,
    source: `revisao`,
    examLabel: `Revisão · Q24`,
    level: `level2`,
    topic: `incapacidade`,
    stem: `Sobre alta programada e análise documental no auxílio por incapacidade temporária: I. Sem prazo fixado, cessa em 120 dias. II. Alta programada é constitucional (Tema 1196/STF). III. Análise documental limitada a 30 dias. IV. Prorrogação sempre presencialmente vedada. Corretas apenas:`,
    options: [
      `I, II e III.`,
      `I e II.`,
      `I, III e IV.`,
      `II, III e IV.`,
      `II e IV.`
    ],
    answer: 0,
    explanation: `I, II e III estão corretas conforme art. 60, §§ 8º e 9º, da Lei 8.213/91 e Tema 1196/STF. IV é falsa: prazos maiores ou prorrogações podem exigir perícia presencial ou por telemedicina.`
  },
  {
    id: `rev-25`,
    source: `revisao`,
    examLabel: `Revisão · Q25`,
    level: `level2`,
    topic: `incapacidade`,
    stem: `Juvenal, contribuinte individual que se aposentou por incapacidade permanente, teve recuperação parcial atestada após três anos. Por não possuir emprego de retorno garantido como o celetista, ele tem direito a:`,
    options: [
      `nova aposentadoria por idade, sem transição.`,
      `mensalidade de recuperação: 100% do valor por 6 meses, 50% nos 6 meses seguintes e 25% nos 6 últimos, até a cessação.`,
      `pagamento integral por 12 meses, sem redução.`,
      `auxílio-acidente de 50% do salário de benefício, de forma vitalícia.`,
      `acréscimo de 25%, por necessidade de assistência permanente de outra pessoa.`
    ],
    answer: 1,
    explanation: `A mensalidade de recuperação (art. 47, II, da Lei 8.213/91) funciona como rampa de transição de 18 meses: 100% nos 6 primeiros meses, 50% nos 6 seguintes e 25% nos últimos 6 meses.`
  },
  {
    id: `rev-26`,
    source: `revisao`,
    examLabel: `Revisão · Q26`,
    level: `level1`,
    topic: `bpc`,
    stem: `Sobre a natureza e o regime jurídico do Benefício de Prestação Continuada (BPC/LOAS), assinale a alternativa correta.`,
    options: [
      `Exige carência mínima de 12 contribuições mensais ao RGPS, dispensada em caso de deficiência.`,
      `É benefício assistencial, sem exigência de contribuição prévia, administrado pelo INSS, custeado pela União, com competência da Justiça Federal para as ações de concessão.`,
      `É devido ao idoso a partir de 60 anos de idade, independentemente de contribuição.`,
      `Pode ser acumulado com aposentadoria por idade de um salário mínimo, mediante opção do beneficiário.`,
      `Seu valor corresponde a um quarto do salário mínimo, corrigido anualmente pelo INPC.`
    ],
    answer: 1,
    explanation: `O BPC é assistencial (sem contribuição), operacionalizado pelo INSS com custeio da União e competência da Justiça Federal. Idade mínima de 65 anos, valor de 1 salário mínimo e vedada acumulação com aposentadoria.`
  },
  {
    id: `rev-27`,
    source: `revisao`,
    examLabel: `Revisão · Q27`,
    level: `level2`,
    topic: `bpc`,
    stem: `Família de 5 pessoas sob o mesmo teto (requerente PCD, cônjuge R$ 1.200, mãe idosa aposentada com R$ 1.621, filho estagiário R$ 800, e 2º filho). Considerando SM de R$ 1.621,00, o cálculo correto da renda familiar per capita para o BPC deve:`,
    options: [
      `somar todas as rendas e dividir por cinco, resultando em R$ 724,20, o que impede a concessão.`,
      `excluir a aposentadoria de um salário mínimo da idosa e o valor do estágio, apurando renda per capita de R$ 240,00, inferior a 1/4 do salário mínimo, o que autoriza a concessão.`,
      `excluir apenas o valor do estágio, apurando renda per capita de R$ 564,20, superior ao limite legal.`,
      `considerar apenas a renda do requerente, desprezando a dos demais membros do grupo familiar.`,
      `somar todas as rendas e dividir por quatro, excluindo a mãe idosa do grupo familiar.`
    ],
    answer: 1,
    explanation: `Excluem-se a aposentadoria/BPC de até 1 SM de outro idoso ou PCD da família e a bolsa de estágio supervisionado. Renda computável: R$ 1.200 / 5 = R$ 240,00 (< R$ 405,25).`
  },
  {
    id: `rev-28`,
    source: `revisao`,
    examLabel: `Revisão · Q28`,
    level: `level2`,
    topic: `bpc`,
    stem: `Sobre a flexibilização do critério de miserabilidade prevista no art. 20-B da LOAS, é correto afirmar que:`,
    options: [
      `a ampliação do limite para até 1/2 do salário mínimo por pessoa é automática para todo requerente idoso.`,
      `a ampliação para até 1/2 do salário mínimo depende de orçamento familiar comprometido com gastos exclusivos de saúde, fraldas, alimentos especiais e medicamentos não fornecidos pelo SUS ou SUAS, conjugado ao grau da deficiência ou à dependência de terceiros para atividades básicas.`,
      `a ampliação para 1/2 do salário mínimo aplica-se exclusivamente às pessoas com deficiência, nunca aos idosos.`,
      `o limite legal é sempre e apenas de 1/4 do salário mínimo, não havendo previsão normativa de ampliação.`,
      `a ampliação foi declarada inconstitucional pelo STF, por violar o equilíbrio orçamentário.`
    ],
    answer: 1,
    explanation: `A expansão do art. 20-B para até 1/2 SM não é automática: exige comprovação de gastos não cobertos pelo SUS/SUAS somados ao fator PCD (grau da deficiência) ou fator idoso (dependência de terceiros nas atividades básicas).`
  },
  {
    id: `rev-29`,
    source: `revisao`,
    examLabel: `Revisão · Q29`,
    level: `level2`,
    topic: `bpc`,
    stem: `Sobre deficiência e controle judicial no BPC: I. A lei não exige grau específico de incapacidade (STJ Info 770). II. STF admite ao juiz superar o teto de 1/4 SM no caso concreto. III. Avaliação é exclusivamente médica. IV. Depende de avaliação biopsicossocial (médica federal + social INSS). Corretas apenas:`,
    options: [
      `I e II.`,
      `I, II e IV.`,
      `II e III.`,
      `I, III e IV.`,
      `III e IV.`
    ],
    answer: 1,
    explanation: `I (STJ REsp 1.962.868), II (STF RE 567.985 / 580.963) e IV (avaliação biopsicossocial dupla) são corretas. III é falsa justamente por excluir a avaliação social.`
  },
  {
    id: `rev-30`,
    source: `revisao`,
    examLabel: `Revisão · Q30`,
    level: `level2`,
    topic: `bpc`,
    stem: `Sobre manutenção, revisão e cobrança no BPC: I. Emprego/MEI suspende sem cancelar e retorno dispensa nova perícia. II. Revisão bienal (2 anos). III. INSS não pode suspender administrativamente benefício judicial. IV. Ressarcimento prescreve em 5 anos mesmo com má-fé (STJ Info 768). Corretas apenas:`,
    options: [
      `I e II.`,
      `I, II e IV.`,
      `II, III e IV.`,
      `I e III.`,
      `III e IV.`
    ],
    answer: 1,
    explanation: `I, II e IV estão corretas. III é falsa: o STJ rejeitou o paralelismo das formas e admite a suspensão administrativa de benefício judicial, desde que garantidos o contraditório e a ampla defesa.`
  }
];
