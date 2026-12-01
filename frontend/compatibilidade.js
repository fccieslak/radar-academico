// Compatibilidade (critérios adicionais): regras de pontuação e fórmulas de consolidação.
// Demonstração no front-end: a configuração abaixo representa dados "previamente definidos no edital".
// Quando o back-end passar a fornecer critérios adicionais, fórmula e pesos, substitua CONFIG_COMPATIBILIDADE.

export const CONCEITO_PARA_PONTUACAO = { A: 100, B: 80, C: 60, D: 0, FF: 0 };

export const FORMULAS = {
  aritmetica: {
    nome: 'Média aritmética simples',
    descricao: 'Soma das pontuações individuais dividida pela quantidade de critérios. Todos têm a mesma influência; não há pesos.',
    usaPesos: false,
  },
  ponderada: {
    nome: 'Média aritmética ponderada',
    descricao: 'Cada pontuação é multiplicada pelo peso do critério; a soma é dividida pela soma dos pesos. O peso define a influência, não altera a pontuação individual.',
    usaPesos: true,
  },
  geometrica: {
    nome: 'Média geométrica',
    descricao: 'Raiz n-ésima do produto das pontuações individuais, sem pesos. Se alguma pontuação for 0%, o resultado consolidado é 0%.',
    usaPesos: false,
  },
};

// Critérios adicionais fictícios por edital (ids do seed). Tipos:
//  - area: experiência acadêmica na área do edital (uma dimensão: experiência);
//  - disciplina: uma disciplina relacionada (duas dimensões independentes: experiência e desempenho).
// Cada dimensão é um item individual da fórmula; pesos só são usados na média ponderada.
export const CONFIG_COMPATIBILIDADE = {
  milano: { formula: 'ponderada', criterios: [
    { tipo: 'area', rotulo: 'Experiência na área do edital', peso: 3 },
    { tipo: 'disciplina', rotulo: 'Aprendizado de Máquina', disciplina: 'Aprendizado de Máquina', pesoExperiencia: 2, pesoDesempenho: 1 },
  ] },
  estocolmo: { formula: 'geometrica', criterios: [
    { tipo: 'area', rotulo: 'Experiência na área do edital' },
    { tipo: 'disciplina', rotulo: 'Energias Renováveis', disciplina: 'Energias Renováveis' },
  ] },
  salamanca: { formula: 'aritmetica', criterios: [
    { tipo: 'area', rotulo: 'Experiência na área do edital' },
    { tipo: 'disciplina', rotulo: 'Finanças Corporativas', disciplina: 'Finanças Corporativas' },
  ] },
  paris: { formula: 'aritmetica', criterios: [] },
  // Edital de teste: só "graduação" é obrigatório; o resto é adicional (fórmula ponderada).
  'demo-compatibilidade': { formula: 'ponderada', criterios: [
    { tipo: 'area', rotulo: 'Experiência na área do edital', peso: 3 },
    { tipo: 'disciplina', rotulo: 'Aprendizado de Máquina', disciplina: 'Aprendizado de Máquina', pesoExperiencia: 2, pesoDesempenho: 1 },
    { tipo: 'disciplina', rotulo: 'Finanças Corporativas', disciplina: 'Finanças Corporativas', pesoExperiencia: 1, pesoDesempenho: 1 },
  ] },
  munique: { formula: 'aritmetica', criterios: [{ tipo: 'area', rotulo: 'Experiência na área do edital' }] },
  coimbra: { formula: 'aritmetica', criterios: [{ tipo: 'area', rotulo: 'Experiência na área do edital' }] },
};

const SEM_CRITERIOS = { formula: 'aritmetica', criterios: [] };

export function configuracaoDoEdital(idEdital) {
  return CONFIG_COMPATIBILIDADE[idEdital] ?? SEM_CRITERIOS;
}

const normalizar = texto => String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Lista as dimensões (itens da fórmula) de cada critério, sem pontuação (usado na visão informativa).
export function dimensoesDoCriterio(criterio) {
  if (criterio.tipo === 'disciplina') {
    return [
      { dimensao: 'experiencia', rotulo: 'Experiência (cursou a disciplina)', peso: criterio.pesoExperiencia ?? 1 },
      { dimensao: 'desempenho', rotulo: 'Desempenho (conceito obtido)', peso: criterio.pesoDesempenho ?? 1 },
    ];
  }
  return [{ dimensao: 'experiencia', rotulo: 'Experiência acadêmica relacionada', peso: criterio.peso ?? 1 }];
}

// Calcula as pontuações individuais (0–100) a partir do perfil. `conceitos` mapeia disciplina → conceito.
export function avaliarCriteriosAdicionais(config, perfil, edital, conceitos = {}) {
  return config.criterios.map(criterio => {
    const dimensoes = dimensoesDoCriterio(criterio).map(item => {
      if (criterio.tipo === 'area') {
        const informado = Array.isArray(perfil?.experiencias);
        const possui = informado && perfil.experiencias.some(e => normalizar(e) === normalizar(edital.area));
        return { ...item, pontuacao: possui ? 100 : 0,
          explicacao: !informado ? 'Experiências não informadas no perfil: 0%.'
            : possui ? 'Experiência na área do edital registrada: 100%.' : 'Nenhuma experiência na área do edital registrada: 0%.' };
      }
      const cursou = Array.isArray(perfil?.disciplinas)
        && perfil.disciplinas.some(d => normalizar(d) === normalizar(criterio.disciplina));
      if (item.dimensao === 'experiencia') {
        return { ...item, pontuacao: cursou ? 100 : 0,
          explicacao: cursou ? 'Disciplina cursada: 100%.' : 'Disciplina não cursada: 0%.' };
      }
      const conceito = cursou ? conceitos[criterio.disciplina] : undefined;
      const pontos = CONCEITO_PARA_PONTUACAO[conceito];
      return { ...item, pontuacao: pontos ?? 0,
        explicacao: pontos === undefined ? 'Sem conceito registrado para a disciplina: 0%.'
          : `Conceito ${conceito} = ${pontos}% (A 100%, B 80%, C 60%, D/FF 0%).` };
    });
    return { criterio, dimensoes };
  });
}

// Consolida as pontuações individuais conforme a fórmula. Retorna { valor, calculo } (valor null = não aplicável).
export function consolidar(formula, itens) {
  if (!itens.length) return { valor: null, calculo: '' };
  const notas = itens.map(i => i.pontuacao);
  const lista = notas.join(' + ');
  if (formula === 'ponderada') {
    const somaPesos = itens.reduce((s, i) => s + i.peso, 0);
    if (!somaPesos) return { valor: null, calculo: '' };
    const soma = itens.reduce((s, i) => s + i.pontuacao * i.peso, 0);
    const numerador = itens.map(i => `${i.pontuacao}×${i.peso}`).join(' + ');
    return { valor: Math.round(soma / somaPesos), calculo: `(${numerador}) ÷ ${somaPesos}` };
  }
  if (formula === 'geometrica') {
    if (notas.some(n => n === 0)) return { valor: 0, calculo: `Há pontuação 0%: o resultado da média geométrica é 0%` };
    const produto = notas.reduce((p, n) => p * n, 1);
    return { valor: Math.round(Math.pow(produto, 1 / notas.length)), calculo: `ⁿ√(${notas.join(' × ')}), n = ${notas.length}` };
  }
  return { valor: Math.round(notas.reduce((s, n) => s + n, 0) / notas.length), calculo: `(${lista}) ÷ ${notas.length}` };
}
