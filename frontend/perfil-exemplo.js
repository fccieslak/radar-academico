// Perfil de exemplo usado SOMENTE quando MODO_USA_PERFIL_EXEMPLO = true (config.js).
// Atende a todos os requisitos obrigatórios dos editais de Milão, Salamanca, Paris e Estocolmo
// (Munique e Coimbra exigem pós-graduação, então o perfil aparece como não elegível para eles).
// Para remover: apague este arquivo e o uso em app.js (busque por "PERFIL_EXEMPLO").
export const PERFIL_EXEMPLO = {
  nome: 'Aluna Exemplo (mock)',
  curso: 'Engenharia de Software',
  area: 'Engenharia e Tecnologia',
  nivel: 'graduação',
  i3: 8.6,
  creditos: 60,
  creditos_concluidos: null,
  creditos_totais: null,
  idiomas: { Inglês: 'B2', Espanhol: 'B1', Francês: 'B2' },
  experiencias: ['Engenharia e Tecnologia'],
  disciplinas: ['Aprendizado de Máquina', 'Energias Renováveis', 'Finanças Corporativas'],
  documentos: { historico_escolar: 'historico-escolar-exemplo.pdf' },
};

// Conceitos fictícios por disciplina (o back-end ainda não armazena notas/conceitos).
export const CONCEITOS_EXEMPLO = {
  'Aprendizado de Máquina': 'B',
  'Energias Renováveis': 'C',
  'Finanças Corporativas': 'D',
};
