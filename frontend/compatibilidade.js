// Apresentação das fórmulas e dimensões. Configuração e cálculo são fornecidos pela API.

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

export function dimensoesDoCriterio(criterio) {
  if (criterio.tipo === 'disciplina') {
    return [
      { dimensao: 'experiencia', rotulo: 'Experiência (cursou a disciplina)', peso: criterio.pesoExperiencia ?? 1 },
      { dimensao: 'desempenho', rotulo: 'Desempenho (conceito obtido)', peso: criterio.pesoDesempenho ?? 1 },
    ];
  }
  return [{ dimensao: 'experiencia', rotulo: 'Experiência acadêmica relacionada', peso: criterio.peso ?? 1 }];
}
