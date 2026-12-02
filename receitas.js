/*
  RECEITAS
  --------
  Para adicionar uma receita, copie um dos blocos { ... } abaixo,
  cole no final da lista (antes do "];") e troque os textos.

  - id: nome curto, sem acentos nem espaços (use hífen). Ex.: "bolo-de-fuba"
  - categoria: "doces", "salgados" ou "sopas"
  - Escreva medidas por extenso ("colher de sopa", "gramas"),
    assim a leitura em voz alta fica mais natural.
*/
const RECEITAS = [
  {
    id: 'bolo-de-cenoura',
    nome: 'Bolo de cenoura com chocolate',
    categoria: 'doces',
    emoji: '🥕',
    tempo: '1 hora',
    porcoes: '12 pedaços',
    dificuldade: 'Fácil',
    ingredientes: [
      '3 cenouras médias, descascadas e picadas',
      '4 ovos',
      '1 xícara de óleo',
      '2 xícaras de açúcar',
      '2 xícaras e meia de farinha de trigo',
      '1 colher de sopa de fermento em pó',
      'Cobertura: 2 colheres de sopa de manteiga',
      'Cobertura: 7 colheres de sopa de chocolate em pó',
      'Cobertura: 1 xícara de açúcar',
      'Cobertura: 5 colheres de sopa de leite'
    ],
    preparo: [
      'Ligue o forno em 180 graus para esquentar. Unte uma forma com manteiga e farinha.',
      'No liquidificador, bata a cenoura, os ovos e o óleo até ficar bem liso.',
      'Despeje numa tigela e misture o açúcar e a farinha, aos poucos, com uma colher.',
      'Por último, misture o fermento com delicadeza.',
      'Coloque a massa na forma e asse por cerca de 40 minutos. Espete um palito no bolo: se sair limpo, está pronto.',
      'Para a cobertura, leve ao fogo baixo a manteiga, o chocolate, o açúcar e o leite, mexendo sempre, até engrossar um pouco.',
      'Espalhe a cobertura ainda quente sobre o bolo.'
    ],
    dica: 'Use luvas grossas ou um pano seco para tirar a forma do forno.'
  },
  {
    id: 'pudim-de-leite',
    nome: 'Pudim de leite condensado',
    categoria: 'doces',
    emoji: '🍮',
    tempo: '1 hora e meia, mais 6 horas na geladeira',
    porcoes: '10 fatias',
    dificuldade: 'Média',
    ingredientes: [
      '1 lata de leite condensado',
      'A mesma medida da lata de leite',
      '3 ovos',
      'Calda: 1 xícara de açúcar'
    ],
    preparo: [
      'Coloque o açúcar direto na forma de pudim, com furo no meio, e leve ao fogo baixo mexendo até virar um caramelo dourado. Cuidado: a calda fica muito quente.',
      'Gire a forma para espalhar a calda pelas laterais e deixe esfriar.',
      'Ligue o forno em 180 graus.',
      'No liquidificador, bata o leite condensado, o leite e os ovos por 2 minutos.',
      'Despeje na forma com a calda e cubra com papel alumínio.',
      'Coloque a forma dentro de uma assadeira maior com água quente, o chamado banho-maria, e asse por cerca de 1 hora.',
      'Espere esfriar, leve à geladeira por pelo menos 6 horas e desenforme virando sobre um prato.'
    ],
    dica: 'Mexa a calda com uma colher de pau e não deixe escurecer demais, senão ela fica amarga.'
  },
  {
    id: 'arroz-soltinho',
    nome: 'Arroz branco soltinho',
    categoria: 'salgados',
    emoji: '🍚',
    tempo: '25 minutos',
    porcoes: '4 porções',
    dificuldade: 'Fácil',
    ingredientes: [
      '2 xícaras de arroz branco',
      '4 xícaras de água quente',
      '2 colheres de sopa de óleo',
      '1 dente de alho amassado',
      'Meia cebola picada',
      '1 colher de chá de sal'
    ],
    preparo: [
      'Esquente a água numa chaleira e deixe separada.',
      'Numa panela, aqueça o óleo em fogo médio e refogue a cebola e o alho até ficarem dourados.',
      'Junte o arroz e o sal e mexa por 2 minutos.',
      'Acrescente a água quente, mexa uma vez e deixe ferver.',
      'Abaixe o fogo, tampe a panela deixando uma pequena abertura e cozinhe por cerca de 15 minutos, até secar a água.',
      'Desligue o fogo e deixe a panela tampada por 5 minutos antes de servir.'
    ],
    dica: 'Não mexa o arroz enquanto ele cozinha. Assim ele fica soltinho.'
  },
  {
    id: 'pao-de-queijo',
    nome: 'Pão de queijo',
    categoria: 'salgados',
    emoji: '🧀',
    tempo: '50 minutos',
    porcoes: '30 unidades',
    dificuldade: 'Média',
    ingredientes: [
      '500 gramas de polvilho azedo',
      '1 xícara de leite',
      'Meia xícara de óleo',
      '1 colher de chá de sal',
      '2 ovos',
      '2 xícaras de queijo meia cura ralado'
    ],
    preparo: [
      'Ligue o forno em 200 graus.',
      'Ferva o leite com o óleo e o sal.',
      'Coloque o polvilho numa tigela e despeje o leite quente por cima, mexendo com uma colher até virar uma farofa.',
      'Espere amornar e junte os ovos, um de cada vez, misturando bem com as mãos.',
      'Acrescente o queijo e amasse até a massa ficar lisa e soltar das mãos.',
      'Passe um pouco de óleo nas mãos e faça bolinhas do tamanho de um limão pequeno.',
      'Coloque numa assadeira, deixando espaço entre elas, e asse por cerca de 25 minutos, até dourar.'
    ],
    dica: 'As bolinhas cruas podem ser congeladas. Asse direto do congelador, com alguns minutos a mais de forno.'
  },
  {
    id: 'canja-de-galinha',
    nome: 'Canja de galinha',
    categoria: 'sopas',
    emoji: '🍲',
    tempo: '50 minutos',
    porcoes: '6 porções',
    dificuldade: 'Fácil',
    ingredientes: [
      '2 peitos de frango, cerca de 600 gramas',
      '1 xícara de arroz',
      '2 litros de água',
      '1 cenoura em cubinhos',
      '1 batata em cubinhos',
      '1 cebola picada',
      '2 dentes de alho amassados',
      '2 colheres de sopa de óleo',
      'Sal a gosto',
      'Cheiro-verde picado a gosto'
    ],
    preparo: [
      'Cozinhe o frango na água com um pouco de sal por cerca de 25 minutos. Retire o frango e guarde o caldo.',
      'Desfie o frango com a ajuda de dois garfos.',
      'Numa panela grande, refogue a cebola e o alho no óleo.',
      'Junte o frango desfiado, o arroz, a cenoura e a batata e mexa um pouco.',
      'Acrescente o caldo do frango e cozinhe em fogo baixo por cerca de 20 minutos, até o arroz ficar bem macio.',
      'Acerte o sal e finalize com o cheiro-verde.'
    ],
    dica: 'Se a canja ficar grossa demais, acrescente um pouco de água quente.'
  },
  {
    id: 'sopa-de-legumes',
    nome: 'Sopa de legumes',
    categoria: 'sopas',
    emoji: '🥣',
    tempo: '40 minutos',
    porcoes: '6 porções',
    dificuldade: 'Fácil',
    ingredientes: [
      '2 batatas',
      '1 cenoura',
      '1 abobrinha',
      '1 chuchu',
      '1 cebola picada',
      '2 dentes de alho amassados',
      '1 colher de sopa de azeite',
      '1 litro e meio de água',
      'Sal a gosto'
    ],
    preparo: [
      'Descasque e corte os legumes em cubos pequenos.',
      'Numa panela, refogue a cebola e o alho no azeite.',
      'Junte os legumes e mexa por 2 minutos.',
      'Acrescente a água e o sal e cozinhe em fogo médio por cerca de 25 minutos, até os legumes ficarem macios.',
      'Se preferir um creme, espere amornar, bata metade da sopa no liquidificador e volte para a panela.'
    ],
    dica: 'A sopa pode ser congelada em porções individuais por até 3 meses.'
  }
];
