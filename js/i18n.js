// Every text shown on the page. To add a language, copy one block and translate it; tests check that no key is missing.
// Values are plain strings, or functions when they depend on numbers or names. Keys ending in "Html" may hold markup.
const I18N = (() => {
  const n = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  const LOGS = 'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection', REPO = 'https://github.com/joaooliveira97/ponte';
  const pt = {
    language: 'Português', languageLabel: 'Língua', title: 'Marcação de férias', heading: 'Férias',
    months: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
    weekdays: ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], initials: ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'],
    holidays: { newYear: 'Ano Novo', goodFriday: 'Sexta-feira Santa', easter: 'Páscoa', freedom: 'Dia da Liberdade', labour: 'Dia do Trabalhador', corpusChristi: 'Corpo de Deus', portugal: 'Dia de Portugal', assumption: 'Assunção de Nossa Senhora', republic: 'Implantação da República', allSaints: 'Todos os Santos', independence: 'Restauração da Independência', immaculate: 'Imaculada Conceição', christmas: 'Natal', carnival: 'Carnaval', municipal: 'Feriado municipal', dayOff: 'Folga' },
    year: 'Ano', undo: 'Desfazer', more: 'Mais opções', sharePlan: 'Guardar ou abrir plano', emptyPlan: 'Começar plano vazio', samplePlan: 'Abrir plano de exemplo', wipe: 'Apagar dados deste browser', wipeSure: 'Confirmar: apagar tudo', wiped: 'Dados apagados',
    whoLabel: 'Quem estás a editar', toolsLabel: 'O que marcar', everyone: 'Todos', addPerson: 'Juntar pessoa', me: 'Eu', personN: k => `Pessoa ${k}`, forEveryone: 'Para todos.',
    tools: { vac: ['Férias', 'Clica ou arrasta para marcar e desmarcar férias.'], lock: ['Fixar', 'Dias de que precisas mesmo. As sugestões nunca lhes mexem.'], block: ['Bloquear', 'Dias em que não dá para tirar férias.'], off: ['Folga', 'Dias livres sem gastar férias. Num feriado, diz que se trabalha.'] },
    tapHint: 'Toca nos dias para marcar e desmarcar férias.', see: k => k ? `Ver ${n(k, 'mudança sugerida', 'mudanças sugeridas')}` : 'Ver sugestões de dias',
    keyVac: 'férias', keyLock: 'fixo, não mexer', keyRest: 'folga dentro da pausa', keyBlock: 'bloqueado', keyAdd: 'sugestão de juntar', keyDel: 'sugestão de tirar', keyAll: 'todos de folga',
    says: { del: 'sugestão de tirar férias', add: 'sugestão de juntar férias', k: 'férias fixas', v: 'férias', x: 'bloqueado' },
    date: (w, d, m) => `${w}, ${d} de ${m}`, span: (a, b) => `${a} a ${b}`,
    days: k => n(k, 'dia', 'dias'), breaks: k => n(k, 'pausa', 'pausas'), over: k => `${n(k, 'dia', 'dias')} a mais`, short: (k, min) => `${n(k, 'período', 'períodos')} com menos de ${min} dias`, noLong: (k, m) => `Falta um período de ${n(k, 'dia', 'dias')}${m ? ` em ${m}` : ''}`,
    rest: 'dias de descanso', used: (a, b, k, final) => `${a} de ${b} de férias, ${n(k, 'pausa', 'pausas')}${final ? ', definitivo' : ''}`, together: 'Juntos', daysWord: 'dias', allOff: 'com todos de folga',
    rules: 'Regras', rulesAll: 'Regras para todos', rulesAllNote: 'Valem para toda a gente. Cada pessoa pode ter exceções na sua ficha.', likeAll: x => `Como todos: ${x}`,
    name: 'Nome', vacationDays: 'Dias de férias', final: 'Plano definitivo', finalNote: 'As sugestões não lhe mexem', min: 'Mínimo seguido', long: 'Período longo', longNone: 'Não preciso', month: 'Mês desse período', anyMonth: 'Qualquer', municipal: 'Feriado municipal', none: 'Nenhum', carnival: 'Carnaval', off: 'Folga', works: 'Trabalha-se',
    clearExceptions: k => `Limpar ${n(k, 'exceção', 'exceções')} no calendário`, clearVacation: 'Apagar férias não fixas', removePerson: 'Retirar pessoa',
    suggestions: 'Sugestões', adjust: x => `Ajustar ${x}`, priority: 'Prioridade', priorities: ['Pausas de cada um', 'Equilíbrio', 'Dias juntos'], working: 'A calcular…', again: 'Sugerir outra vez', suggest: 'Sugerir os melhores dias', nothing: 'Não há mais mudanças a propor.',
    restNow: (many, k) => `dias de descanso${many ? ' ao todo' : ''}, agora ${k}`, togetherNow: k => `dias juntos, agora ${k}`, acceptAll: 'Aceitar tudo', discard: 'Descartar', accept: 'Aceitar', reject: 'Rejeitar', show: x => `Ver ${x} no calendário`, changes: k => n(k, 'mudança sugerida', 'mudanças sugeridas'),
    spends: k => `Gasta ${n(k, 'dia', 'dias')} e dá`, inRow: k => `${k} dias seguidos`, frees: (k, x) => `Liberta ${n(k, 'dia', 'dias')} da pausa de ${x}`,
    allFinal: 'Todos os planos estão como definitivos. Inclui pelo menos uma pessoa.', tooManyFixed: (x, a, b) => `${x} tem ${a} dias fixos mas só ${n(b, 'dia', 'dias')} de férias.`,
    impossible: (x, d, min, long, m) => `Não há forma de cumprir todas as regras de ${x}: ${n(d, 'dia', 'dias')}, no mínimo ${n(min, 'seguido', 'seguidos')}${long ? `, um período de ${n(long, 'dia', 'dias')}${m ? ` em ${m}` : ''}` : ''}, com os dias fixos e bloqueados. Alivia uma delas.`,
    panel: 'Sugestões e regras', panels: 'Painéis', close: 'Fechar', shareNote: 'Este texto contém o plano inteiro, com nomes e datas. Copia-o para o guardar, ou cola outro para o abrir.', planText: 'Texto do plano', open: 'Abrir este texto', copy: 'Copiar', copied: 'Copiado.', selected: 'Selecionado. Copia com o teclado.', notPlan: 'Este texto não é um plano. Cola o texto completo que foi copiado.',
    guide: 'As sugestões e os feriados são uma ajuda. Confirma as datas com a tua empresa antes de marcares seja o que for.', version: v => `Ponte, versão ${v} beta. Ainda pode ter erros e mudar.`, about: 'Privacidade e sobre o projeto',
    privacy: 'O que introduzes fica guardado só neste browser. O site não recebe nem guarda esses dados, e não usa cookies, contas ou estatísticas. Podes apagá-los em Mais opções, "Apagar dados deste browser".',
    hostingHtml: `A página está alojada no GitHub Pages, que regista o endereço IP de quem a visita <a href="${LOGS}">por razões de segurança</a>.`, aboutHtml: `Projeto pessoal e gratuito, feito com IA. O <a href="${REPO}">código está no GitHub</a>.`,
  };
  const en = {
    language: 'English', languageLabel: 'Language', title: 'Vacation planner', heading: 'Vacation',
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], initials: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    holidays: { newYear: 'New Year’s Day', goodFriday: 'Good Friday', easter: 'Easter Sunday', freedom: 'Freedom Day', labour: 'Labour Day', corpusChristi: 'Corpus Christi', portugal: 'Portugal Day', assumption: 'Assumption Day', republic: 'Republic Day', allSaints: 'All Saints’ Day', independence: 'Restoration of Independence', immaculate: 'Immaculate Conception', christmas: 'Christmas Day', carnival: 'Carnival', municipal: 'Municipal holiday', dayOff: 'Day off' },
    year: 'Year', undo: 'Undo', more: 'More options', sharePlan: 'Save or open plan', emptyPlan: 'Start an empty plan', samplePlan: 'Open the example plan', wipe: 'Delete data in this browser', wipeSure: 'Confirm: delete everything', wiped: 'Data deleted',
    whoLabel: 'Who you are editing', toolsLabel: 'What to mark', everyone: 'Everyone', addPerson: 'Add person', me: 'Me', personN: k => `Person ${k}`, forEveryone: 'For everyone.',
    tools: { vac: ['Vacation', 'Click or drag to mark and unmark vacation.'], lock: ['Fix', 'Days you really need. Suggestions never touch them.'], block: ['Block', 'Days when vacation isn’t possible.'], off: ['Day off', 'Free days that don’t use vacation. On a holiday, it means you work.'] },
    tapHint: 'Tap days to mark and unmark vacation.', see: k => k ? `See ${n(k, 'suggested change', 'suggested changes')}` : 'See suggested days',
    keyVac: 'vacation', keyLock: 'fixed, don’t touch', keyRest: 'day off within the break', keyBlock: 'blocked', keyAdd: 'suggested to add', keyDel: 'suggested to remove', keyAll: 'everyone is off',
    says: { del: 'suggested to remove', add: 'suggested to add', k: 'fixed vacation', v: 'vacation', x: 'blocked' },
    date: (w, d, m) => `${w}, ${d} ${m}`, span: (a, b) => `${a} to ${b}`,
    days: k => n(k, 'day', 'days'), breaks: k => n(k, 'break', 'breaks'), over: k => `${n(k, 'day', 'days')} too many`, short: (k, min) => `${n(k, 'period', 'periods')} under ${min} days`, noLong: (k, m) => `Missing a period of ${n(k, 'day', 'days')}${m ? ` in ${m}` : ''}`,
    rest: 'days of rest', used: (a, b, k, final) => `${a} of ${b} vacation days, ${n(k, 'break', 'breaks')}${final ? ', final' : ''}`, together: 'Together', daysWord: 'days', allOff: 'with everyone off',
    rules: 'Rules', rulesAll: 'Rules for everyone', rulesAllNote: 'They apply to everyone. Each person can have exceptions in their own rules.', likeAll: x => `As everyone: ${x}`,
    name: 'Name', vacationDays: 'Vacation days', final: 'Final plan', finalNote: 'Suggestions don’t change it', min: 'Minimum in a row', long: 'Long period', longNone: 'Not needed', month: 'Month for that period', anyMonth: 'Any', municipal: 'Municipal holiday', none: 'None', carnival: 'Carnival', off: 'Day off', works: 'Working day',
    clearExceptions: k => `Clear ${n(k, 'exception', 'exceptions')} on the calendar`, clearVacation: 'Delete unfixed vacation', removePerson: 'Remove person',
    suggestions: 'Suggestions', adjust: x => `Adjust ${x}`, priority: 'Priority', priorities: ['Each one’s breaks', 'Balance', 'Days together'], working: 'Calculating…', again: 'Suggest again', suggest: 'Suggest the best days', nothing: 'There are no more changes to suggest.',
    restNow: (many, k) => `days of rest${many ? ' in total' : ''}, now ${k}`, togetherNow: k => `days together, now ${k}`, acceptAll: 'Accept all', discard: 'Discard', accept: 'Accept', reject: 'Reject', show: x => `Show ${x} on the calendar`, changes: k => n(k, 'suggested change', 'suggested changes'),
    spends: k => `Uses ${n(k, 'day', 'days')} and gives`, inRow: k => `${k} days in a row`, frees: (k, x) => `Frees ${n(k, 'day', 'days')} from the break of ${x}`,
    allFinal: 'Every plan is marked as final. Include at least one person.', tooManyFixed: (x, a, b) => `${x} has ${a} fixed days but only ${n(b, 'vacation day', 'vacation days')}.`,
    impossible: (x, d, min, long, m) => `There’s no way to meet all the rules for ${x}: ${n(d, 'day', 'days')}, at least ${min} in a row${long ? `, one period of ${n(long, 'day', 'days')}${m ? ` in ${m}` : ''}` : ''}, with the fixed and blocked days. Relax one of them.`,
    panel: 'Suggestions and rules', panels: 'Panels', close: 'Close', shareNote: 'This text holds the whole plan, with names and dates. Copy it to save it, or paste another one to open it.', planText: 'Plan text', open: 'Open this text', copy: 'Copy', copied: 'Copied.', selected: 'Selected. Copy it with the keyboard.', notPlan: 'This text isn’t a plan. Paste the full text that was copied.',
    guide: 'Suggestions and holidays are only a guide. Confirm the dates with your employer before you book anything.', version: v => `Ponte, version ${v} beta. It may still have bugs and change.`, about: 'Privacy and about this project',
    privacy: 'What you enter is stored only in this browser. The site doesn’t receive or store it, and uses no cookies, accounts or statistics. You can delete it in More options, "Delete data in this browser".',
    hostingHtml: `The page is hosted on GitHub Pages, which logs visitors’ IP addresses <a href="${LOGS}">for security purposes</a>.`, aboutHtml: `A free personal project, made with AI. The <a href="${REPO}">code is on GitHub</a>.`,
  };
  return { pt, en };
})();
if (typeof module !== 'undefined') module.exports = I18N;
