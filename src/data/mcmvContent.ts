export interface McmvStep {
  number: string;
  title: string;
  summary: string;
  detail: string;
}

export interface McmvFaqItem {
  id: string;
  category: 'regras' | 'parcelas' | 'fgts' | 'documentos';
  question: string;
  answer: string;
}

export interface McmvChecklistItem {
  id: string;
  label: string;
  note: string;
}

export const MCMV_EASY_STEPS: McmvStep[] = [
  {
    number: '01',
    title: 'Entenda sua faixa e renda familiar',
    summary: 'Some a renda bruta de quem vai comprar junto.',
    detail:
      'No Minha Casa, Minha Vida, você pode compor renda com cônjuge, companheiro(a), familiares ou até amigos, conforme regras do banco. Isso ajuda a respeitar o limite de 30% da parcela.',
  },
  {
    number: '02',
    title: 'Verifique seu FGTS e reserva de entrada',
    summary: 'O saldo do FGTS pode abater boa parte da entrada.',
    detail:
      'Quem tem carteira assinada sob regime do FGTS pode usar o saldo disponível na compra do primeiro imóvel residencial, respeitando os critérios da Caixa Econômica Federal.',
  },
  {
    number: '03',
    title: 'Organize os documentos essenciais',
    summary: 'Documentação em dia agiliza a análise de crédito.',
    detail:
      'Separe RG/CPF, certidão de estado civil, comprovante de endereço, comprovantes de renda (holerites, extrato bancário ou Imposto de Renda) e extrato do FGTS.',
  },
  {
    number: '04',
    title: 'Faça a análise oficial de crédito',
    summary: 'Descubra o valor exato aprovado antes de fechar negócio.',
    detail:
      'A simulação do site é educativa para planejamento. O valor real financiado, a taxa final e eventual subsídio são confirmados exclusivamente na análise oficial da instituição financeira.',
  },
  {
    number: '05',
    title: 'Escolha o imóvel e acompanhe a assinatura',
    summary: 'Atendimento próximo até a entrega das chaves.',
    detail:
      'Com o crédito aprovado, buscamos juntos casas, apartamentos ou lançamentos compatíveis em Franco da Rocha, Caieiras, Francisco Morato ou Jundiaí e acompanhamos cada etapa documental.',
  },
];

export const MCMV_DOCUMENT_CHECKLIST: McmvChecklistItem[] = [
  {
    id: 'doc-id',
    label: 'Documento oficial com foto e CPF (RG ou CNH)',
    note: 'Válido e legível para todos os compradores que compõem a renda.',
  },
  {
    id: 'doc-civil',
    label: 'Certidão de nascimento ou casamento atualizada',
    note: 'Ou declaração de união estável / averbação de divórcio, quando aplicável.',
  },
  {
    id: 'doc-renda',
    label: 'Comprovantes de renda dos últimos meses',
    note: 'Holerites (CLT), declaração de IR completa ou extratos bancários (autônomos/MEI).',
  },
  {
    id: 'doc-fgts',
    label: 'Extrato analítico do FGTS e Carteira de Trabalho Digital',
    note: 'Necessário para usar o saldo na entrada e verificar o tempo de contribuição.',
  },
  {
    id: 'doc-endereco',
    label: 'Comprovante de residência recente',
    note: 'Conta de água, luz, telefone ou correspondência bancária dos últimos 60 dias.',
  },
];

export const MCMV_FAQ_ITEMS: McmvFaqItem[] = [
  {
    id: 'faq-comprometimento',
    category: 'parcelas',
    question: 'O que é comprometimento de renda e por que existe o limite de 30%?',
    answer:
      'É o percentual da sua renda familiar bruta mensal destinado ao pagamento da parcela do financiamento. Como regra geral de segurança financeira dos bancos, a parcela não pode ultrapassar 30% da renda comprovada. Se você já possui outros empréstimos ou financiamentos ativos (como carro ou consignado), eles podem reduzir a margem disponível na análise oficial.',
  },
  {
    id: 'faq-price-sac',
    category: 'parcelas',
    question: 'Qual a diferença entre Tabela Price e Tabela SAC na prática?',
    answer:
      'Na Tabela Price, as parcelas tendem a ser menores no início e mais estáveis ao longo do tempo (corrigidas pela TR), o que costuma facilitar o encaixe no limite de 30% da renda. Na Tabela SAC, a primeira parcela começa um pouco mais alta, mas o valor diminui mês a mês e o total de juros pagos ao final do contrato tende a ser menor.',
  },
  {
    id: 'faq-composicao',
    category: 'regras',
    question: 'Posso somar minha renda com outra pessoa para aprovar a parcela?',
    answer:
      'Sim. A composição de renda permite somar a renda mensal de duas ou mais pessoas (como casal, pais e filhos ou outros compradores elegíveis) no mesmo financiamento. Além de aumentar o poder de compra, isso ajuda a manter a parcela dentro dos 30% exigidos.',
  },
  {
    id: 'faq-autonomo',
    category: 'documentos',
    question: 'Sou autônomo ou MEI. Posso financiar pelo Minha Casa, Minha Vida?',
    answer:
      'Sim, desde que consiga comprovar renda formalmente de acordo com os critérios da instituição financeira — normalmente por meio da Declaração de Imposto de Renda Pessoa Física, pró-labore, DECORE (quando aceito) ou movimentação bancária consistente. Cada perfil é avaliado individualmente na análise oficial.',
  },
  {
    id: 'faq-fgts',
    category: 'fgts',
    question: 'Quando posso usar meu FGTS como entrada e ter desconto nos juros?',
    answer:
      'Em geral, o FGTS pode ser utilizado na compra do primeiro imóvel residencial urbano na cidade onde você mora ou trabalha, desde que você tenha ao menos 3 anos de trabalho sob o regime do FGTS (mesmo em períodos não consecutivos) e não possua outro financiamento ativo no SFH nem imóvel próprio no mesmo município.',
  },
  {
    id: 'faq-subsidio',
    category: 'fgts',
    question: 'Quem tem direito ao subsídio do governo e preciso devolver esse valor?',
    answer:
      'O subsídio é um desconto do governo federal para famílias com renda de até R$ 5.000 (Faixas 1 e 2). Ele pode chegar a R$ 55 mil (R$ 65 mil na Região Norte) e é maior para quem tem renda menor, considerando também o município. Esse valor não precisa ser devolvido enquanto as regras do contrato forem cumpridas. Na Faixa 3 e na Classe Média não há subsídio, mas os juros são menores que os do mercado. Fonte: Ministério das Cidades.',
  },
  {
    id: 'faq-entrada-zero',
    category: 'parcelas',
    question: 'Preciso ter dinheiro guardado para entrada e documentação?',
    answer:
      'Na maioria dos casos, sim. Os bancos costumam financiar até 80% do valor de avaliação do imóvel, sendo os 20% restantes cobertos pela combinação de entrada em dinheiro, saldo de FGTS e eventual subsídio. Além disso, é importante planejar despesas de cartório e ITBI — lembrando que a legislação prevê descontos de registro para a aquisição do primeiro imóvel financiado pelo SFH.',
  },
  {
    id: 'faq-imovel-usado',
    category: 'regras',
    question: 'O programa vale apenas para apartamentos na planta ou também para casas e imóveis usados?',
    answer:
      'O Minha Casa, Minha Vida pode contemplar tanto imóveis novos (na planta ou prontos) quanto imóveis usados, respeitando o teto de valor e o percentual máximo de financiamento definido para cada faixa e município na data da contratação.',
  },
  {
    id: 'faq-restricao',
    category: 'documentos',
    question: 'Quem tem restrição no nome (SPC/Serasa) consegue financiar?',
    answer:
      'Nas modalidades financiadas via recursos do FGTS (Faixas 1 financiada, 2, 3 e 4), a instituição financeira realiza análise cadastral e de crédito (incluindo consultas a cadastros de restrição e SCR do Banco Central). Regularizar pendências antes da análise aumenta significativamente as chances de aprovação.',
  },
  {
    id: 'faq-garantia',
    category: 'documentos',
    question: 'A simulação feita aqui no site garante aprovação do meu financiamento?',
    answer:
      'Não. Por transparência e conformidade com as normas do mercado imobiliário e bancário, nossa calculadora tem caráter estritamente educativo e orientativo. A aprovação, a taxa exata de juros (CET), os seguros obrigatórios e o valor final do subsídio são definidos somente pela análise oficial da Caixa Econômica Federal ou banco financiador.',
  },
];
