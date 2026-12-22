import { articleHref } from "./library-routes.js";
import { getSheetLayout } from "./sheet-layout.js";

// Each destination is a public field ID. Character names and values stay local.
const guideArticles = {
  vampiro: "mechanics-regras-basicas-criacao-atributos-e-habilidades",
  cacador: "mechanics-h5-regras-h5-criacao-roteiro",
  changeling: "mechanics-criacao-de-personagem-roteiro-de-criacao-c20",
  mago: "mechanics-m20-regras-e-caracteristicas-roteiro-de-criacao",
  aparicao: "mechanics-criacao-de-personagem-roteiro-w20",
};

const identity = ["Nome", "identidade-nome"];
const background = ["Antecedentes", "antecedentes-antecedentes-e-niveis"];
const traits = [
  "Qualidades e Defeitos",
  "qualidades-e-defeitos-qualidades-e-custos",
];
const history = ["História", "anotacoes-historia-e-notas"];
const advantages = [
  "Escolha as vantagens",
  "Distribua 7 pontos entre Antecedentes e Qualidades. Registre 2 pontos de Defeitos e confira os ajustes das suas outras escolhas.",
  [background, traits],
];
const steps = {
  vampiro: [
    [
      "Imagine a vida mortal",
      "Quem você era antes do Abraço? Dê um nome ao personagem, descreva o conceito e escolha uma Ambição de longo prazo e um Desejo imediato.",
      [
        identity,
        ["Conceito", "identidade-conceito"],
        ["Ambição", "identidade-ambicao"],
      ],
    ],
    [
      "Defina o Abraço",
      "Escolha o clã e registre quem o transformou. Combine a geração com o Narrador e confira a Potência de Sangue correspondente.",
      [
        ["Clã", "identidade-cla"],
        ["Senhor", "identidade-senhor"],
        ["Geração", "identidade-geracao"],
        ["Potência", "condicao-potencia-de-sangue"],
      ],
    ],
    "attributes",
    "skills",
    [
      "Escolha especializações",
      "Adicione uma a cada Habilidade adquirida entre Ciência, Erudição, Ofícios e Performance. Escolha mais uma livre e confira a do predador. Só uma se aplica por rolagem.",
      [
        ["Ciência", "especializacao-habilidades-mentais-ciencia"],
        ["Erudição", "especializacao-habilidades-mentais-erudicao"],
        ["Ofícios", "especializacao-habilidades-fisicas-oficios"],
        ["Performance", "especializacao-habilidades-sociais-performance"],
      ],
      "Especializações",
    ],
    [
      "Escolha como caçar",
      "Registre as Disciplinas do clã e um poder por nível adquirido. Se houver um tipo de predador, aplique as mudanças que ele concede.",
      [
        ["Disciplinas", "disciplina-1-nome"],
        ["Poderes", "disciplina-1-poder-1"],
        ["Predador", "identidade-predador"],
      ],
    ],
    [
      "Escolha vantagens e desvantagens",
      "Distribua 7 pontos de Vantagens entre Antecedentes e Qualidades e registre pelo menos 2 pontos de Defeitos. Confira as opções disponíveis com o Narrador.",
      [["Traços e pontos", "traco-1-nome"], background, traits],
      "Vantagens e Defeitos",
    ],
    [
      "Crie os vínculos",
      "Associe cada Convicção a um Pilar mortal. Descreva suas relações na coterie e confira a Humanidade e a Fome iniciais da crônica.",
      [
        ["Princípios", "principios-da-cronica"],
        ["Perdição", "perdicao-do-cla"],
        ["Convicções", "conviccoes-e-vinculos-conviccoes"],
        ["Pilares", "conviccoes-e-vinculos-pilares"],
        ["Humanidade", "condicao-humanidade"],
        ["Fome", "sangue-fome"],
        ["Ressonância", "sangue-ressonancia"],
      ],
    ],
    [
      "Complete a história e o sangue",
      "Registre as datas da vida mortal e do Abraço, a aparência e os vínculos. Confira os efeitos da Potência de Sangue e anote a experiência total e a gasta.",
      [
        ["Biografia", "idade-verdadeira"],
        ["Aparência", "aparencia"],
        history,
        ["Efeitos do sangue", "potencia-surto-de-sangue"],
        ["Experiência", "experiencia-experiencia-total"],
      ],
      "Potência de Sangue e Geração",
    ],
  ],
  cacador: [
    [
      "Defina a motivação",
      "O que levou você à caçada? Registre conceito, Ambição e Desejo. Identifique os Pilares que o ligam à vida comum.",
      [
        identity,
        ["Conceito", "identidade-conceito"],
        ["Ambição", "identidade-ambicao"],
        ["Pilares", "identidade-pilares"],
      ],
    ],
    [
      "Escolha Credo e Ímpeto",
      "Escolha uma abordagem para a caçada e a força que o impele a continuar. Anote a condição de Redenção.",
      [
        ["Credo", "identidade-credo"],
        ["Ímpeto", "identidade-impeto"],
        ["Redenção", "identidade-redencao"],
      ],
    ],
    "attributes",
    "skills",
    advantages,
    [
      "Escolha os Trunfos",
      "Escolha dois Trunfos ou um Trunfo e duas Distinções. Registre os requisitos, a parada de dados e como você acessa cada recurso.",
      [
        ["Trunfos", "trunfos-e-distincoes-trunfos"],
        ["Distinções", "trunfos-e-distincoes-distincoes-e-requisitos"],
      ],
    ],
    [
      "Forme a célula",
      "Mapeie aliados e contatos. Combine o Perigo e o Desespero com o grupo e anote o equipamento disponível.",
      [
        ["Célula", "identidade-celula"],
        ["Relações", "cacada-relacoes-da-celula"],
        ["Desespero", "celula-desespero"],
        ["Perigo", "celula-perigo"],
        ["Equipamento", "anotacoes-equipamento"],
      ],
    ],
  ],
  changeling: [
    [
      "Imagine as duas vidas",
      "Defina o conceito mortal e a natureza feérica. Escolha Kith e Aspecto e anote Direitos Inatos e Fraquezas.",
      [
        identity,
        ["Kith", "identidade-kith"],
        ["Aspecto", "identidade-aspecto"],
        ["Direitos Inatos", "natureza-feerica-direitos-inatos"],
        ["Fraquezas", "natureza-feerica-fraquezas"],
      ],
    ],
    [
      "Escolha seus vínculos",
      "Defina a Corte e um Legado para cada lado. Registre a Casa, quando aplicável, e os companheiros da mixórdia.",
      [
        ["Corte", "identidade-corte"],
        ["Seelie", "identidade-legado-seelie"],
        ["Unseelie", "identidade-legado-unseelie"],
        ["Casa", "identidade-casa"],
      ],
    ],
    "attributes",
    "skills",
    [
      "Monte os truques",
      "Distribua 5 pontos de Antecedentes, 3 de Artes e 5 de Alçadas. Confira quais alvos cada Arte pode afetar com as Alçadas escolhidas.",
      [
        background,
        ["Artes", "artes-artes-niveis-e-truques"],
        ["Alçadas", "alcadas-ator"],
      ],
      "Roteiro de criação C20",
    ],
    [
      "Ajuste os Temperamentos",
      "Comece com Glamour 4, Força de Vontade 4 e Banalidade 3. Aplique os ajustes do Aspecto e diferencie as reservas atuais dos valores permanentes.",
      [
        ["Glamour", "temperamentos-reservas-glamour-permanente"],
        ["Vontade", "temperamentos-reservas-forca-de-vontade-permanente"],
        ["Banalidade", "temperamentos-reservas-banalidade-permanente"],
      ],
      "Roteiro de criação C20",
    ],
    [
      "Finalize a história",
      "Aplique os pontos de bônus. Registre Qualidades, Defeitos e a Antítese e descreva a relação do personagem com o Sonhar.",
      [traits, ["Antítese", "natureza-feerica-antitese"], history],
    ],
  ],
  mago: [
    [
      "Descreva o Despertar",
      "Defina conceito, Natureza e Comportamento. Escolha a Essência do Avatar e registre a afiliação e a facção.",
      [
        identity,
        ["Natureza", "identidade-natureza"],
        ["Essência", "identidade-essencia"],
        ["Afiliação", "identidade-afiliacao"],
      ],
    ],
    "attributes",
    "skills",
    [
      "Construa o foco",
      "Distribua 7 pontos de Antecedentes. Explique como a realidade funciona para o mago e escolha práticas e instrumentos coerentes com esse paradigma.",
      [
        background,
        ["Paradigma", "foco-paradigma"],
        ["Práticas", "foco-praticas"],
        ["Instrumentos", "foco-instrumentos"],
      ],
      "Paradigma, prática e instrumentos",
    ],
    [
      "Escolha as Esferas",
      "Distribua 6 pontos respeitando a afinidade e o limite de Arete. Combine com a mesa o uso de Esferas opcionais e descreva um Efeito possível.",
      [
        ["Esferas", "esferas-correspondencia"],
        ["Opcionais", "foco-esferas-opcionais"],
        ["Efeitos", "pratica-e-anotacoes-pratica-instrumentos-e-efeitos"],
      ],
      "Esferas",
    ],
    [
      "Registre os recursos",
      "Os valores de partida são Arete 1, Força de Vontade 5, Quintessência igual ao Avatar e Paradoxo 0. Aplique os 15 pontos de bônus e confira os limites finais.",
      [
        ["Arete", "trilhas-arete"],
        ["Vontade", "trilhas-forca-de-vontade"],
        ["Quintessência", "recursos-magicos-quintessencia"],
        ["Paradoxo", "recursos-magicos-paradoxo"],
        traits,
      ],
      "Roteiro de criação",
    ],
  ],
  aparicao: [
    [
      "Recorde a vida e a morte",
      "Escolha Natureza e Comportamento. Descreva como morreu e qual arrependimento ainda o prende ao mundo dos vivos.",
      [
        identity,
        ["Natureza", "identidade-natureza"],
        ["Vida", "identidade-vida"],
        ["Morte", "identidade-morte"],
        ["Arrependimento", "identidade-arrependimento"],
      ],
    ],
    "attributes",
    "skills",
    [
      "Defina o que o prende",
      "Distribua 7 pontos de Antecedentes, 10 de Paixões e 10 de Grilhões. Dê a cada Paixão uma emoção e a cada Grilhão um vínculo concreto.",
      [
        background,
        ["Paixões", "paixoes-paixoes-e-intensidades"],
        ["Grilhões", "grilhoes-grilhoes-e-niveis"],
      ],
      "Roteiro W20",
    ],
    [
      "Escolha os Arcanoi",
      "Distribua 5 pontos conforme os limites de criação. Diferencie as artes Comuns das Iniciadas e registre quem ensinou cada uma.",
      [
        ["Arcanoi", "arcanoi-arcanoi-e-niveis"],
        ["Artes Comuns", "aprendizado-de-arcanoi-artes-comuns-conhecidas"],
        [
          "Iniciadas",
          "aprendizado-de-arcanoi-artes-iniciadas-conhecidas-e-instrucao",
        ],
      ],
    ],
    [
      "Calcule as reservas",
      "Comece com Corpus 10, Força de Vontade 5 e Pathos 5 + Memoriam. Refine a Psique com 15 pontos de bônus e confira os limites.",
      [
        ["Corpus", "trilhas-corpus"],
        ["Vontade", "trilhas-forca-de-vontade"],
        ["Pathos", "trilhas-pathos"],
        traits,
      ],
      "Recursos iniciais",
    ],
    [
      "Dê voz à Sombra",
      "Defina o arquétipo e o Guia da Sombra. Registre Angústia e Paixões Sombrias e escolha Espinhos conforme as regras da Sombra.",
      [
        ["Arquétipo", "sombra-arquetipo-da-sombra"],
        ["Guia", "sombra-guia-da-sombra"],
        ["Angústia", "angustia-angustia-permanente"],
        ["Paixões Sombrias", "sombra-paixoes-sombrias"],
        ["Espinhos", "sombra-espinhos-e-custos"],
      ],
    ],
  ],
};

export function creationGuide(system, references) {
  const definitions = new Map(
    system.sheet.groups.flatMap((group) =>
      group.fields.map((field) => [field.id, field]),
    ),
  );
  const overview = system.sections.find(
    (entry) => entry.id === guideArticles[system.id],
  );
  const fifth = system.editionLabel === "5E";
  const sections = getSheetLayout(system).pages[0].sections;
  function distribution(attributes) {
    const title = attributes ? "Atributos" : "Habilidades";
    const columns = sections.find((section) => section.title === title).columns;
    const fields = columns.map(([block]) => [block.title, block.fields[0].id]);
    if (fifth && attributes) {
      const suffix = system.id === "vampiro" ? "-maxima" : "";
      fields.push(
        ["Vitalidade", "trilhas-vitalidade" + suffix],
        ["Vontade", "trilhas-forca-de-vontade" + suffix],
      );
    }
    const text = attributes
      ? fifth
        ? "Atribua 4 a um Atributo, 3 a três, 2 a quatro e 1 ao restante. Vitalidade é Vigor + 3. Força de Vontade é Autocontrole + Determinação."
        : "Ordene os três grupos por prioridade. Some 7 pontos ao principal, 5 ao secundário e 3 ao último, além dos valores básicos."
      : fifth
        ? "Escolha um perfil generalista, equilibrado ou especialista. Distribua os níveis conforme o perfil e anote as especializações."
        : "Priorize Talentos, Perícias e Conhecimentos separadamente dos Atributos. Distribua 13, 9 e 5 pontos nessa ordem de prioridade e confira os limites iniciais.";
    return [
      `Distribua ${attributes ? "os Atributos" : "as Habilidades"}`,
      text,
      fields,
      system.id === "cacador"
        ? attributes
          ? "Distribuição de Atributos"
          : "Distribuições de Habilidades"
        : overview.title,
    ];
  }
  return steps[system.id].map((step) => {
    const [title, text, fields, article] =
      typeof step === "string" ? distribution(step === "attributes") : step;
    const topic = step === advantages ? "Criação — roteiro" : article;
    const rule =
      topic &&
      system.sections.find(
        (entry) => entry.title === topic && entry.category === "mechanics",
      );
    const related =
      (article && references.heading(article)) ||
      fields
        .map(([, id]) => references.field(definitions.get(id)))
        .find((ref) => ref && !ref.href.includes("/ficha/"));
    return {
      title,
      text,
      links: fields.map(([label, id]) => ({
        label,
        id,
        href: `#/sistema/${system.id}/ficha/campo/${id}`,
      })),
      rule:
        !rule && related
          ? related
          : {
              href: articleHref(system.id, rule || overview),
              title: (rule || overview).title,
            },
    };
  });
}
