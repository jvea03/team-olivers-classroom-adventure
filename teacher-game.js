(() => {
  const parseWords = text => String(text || '').split(/\n+/).map(line => line.trim()).filter(Boolean).map(line => {
    const parts = line.split('|').map(s => s.trim()).filter(Boolean);
    const right = parts[0];
    const wrong = parts.slice(1);
    while (wrong.length < 3) {
      const mix = right.split('');
      if (mix.length > 2) { const i = 1 + Math.floor(Math.random() * (mix.length - 2)); [mix[i], mix[i + 1]] = [mix[i + 1], mix[i]]; }
      const w = mix.join('') || right + 'e';
      if (w !== right && !wrong.includes(w)) wrong.push(w); else wrong.push(right + 'e');
    }
    return [right, ...wrong.slice(0, 3)];
  });
  const parseQuestions = text => String(text || '').split(/\n+/).map(line => line.trim()).filter(Boolean).map(line => {
    const p = line.split('|').map(s => s.trim());
    if (p.length >= 4) return { q: p[0], a: p[1], opts: p.slice(1), s: 'mix' };
    return { q: p[0], a: p[1] || '', s: 'math' };
  }).filter(x => x.q && x.a);

  const game = {
    id: 'team',
    name: "Team Oliver's Classroom Adventure",
    path: '/team-olivers-classroom-adventure/',
    defaults: { subject: 'keep', difficulty: 'normal', timeLimit: '0', words: '', questions: '' },
    fields: [
      { key: 'subject', label: 'Quiz subject', type: 'select', options: [['keep', 'Leave the player’s choice'], ['math', 'Math'], ['spell', 'Spelling'], ['geo', 'Geography'], ['sci', 'Science'], ['mix', 'Mix']] },
      { key: 'difficulty', label: 'Difficulty', type: 'select', options: [['easy', 'Easier'], ['normal', 'Same as free play'], ['hard', 'Harder']] },
      { key: 'timeLimit', label: 'Seconds per question (0 keeps the game’s own speed rounds)', type: 'number' },
      { key: 'words', label: 'Custom spelling list, one word per line', type: 'textarea', hint: 'Optional: word|wrong|wrong|wrong' },
      { key: 'questions', label: 'Custom questions, one per line', type: 'textarea', hint: 'Math: 7 + 5|12    Choice: Capital of France?|Paris|Rome|Madrid|Berlin' },
    ],
    normalize(s) {
      const words = Array.isArray(s.words) ? s.words : parseWords(s.words);
      const custom = Array.isArray(s.custom) ? s.custom : parseQuestions(s.questions);
      return { ...s, timeLimit: String(Math.max(0, Math.min(120, +s.timeLimit || 0))), words, custom, wordText: Array.isArray(s.words) ? s.words.map(w => w[0] || w).join('\n') : (s.words || ''), questionText: s.questions || s.questionText || '' };
    },
    apply(s) {
      if (window.TeamOliverApply) TeamOliverApply(s ? { ...s, words: Array.isArray(s.words) ? s.words : parseWords(s.wordText || s.words), custom: s.custom || parseQuestions(s.questionText || s.questions) } : null);
    },
    worksheet(s, key) {
      const words = (Array.isArray(s.words) ? s.words : parseWords(s.words)).map(w => w[0]);
      const qs = s.custom || parseQuestions(s.questions);
      const wordRows = words.map((w, i) => `<tr><td>${i + 1}</td><td>${key ? w : '____________'}</td></tr>`).join('');
      const qRows = qs.map((q, i) => `<tr><td>${i + 1}</td><td>${q.q}</td><td>${key ? q.a : ''}</td></tr>`).join('');
      TeacherPack.printHtml("Team Oliver worksheet", `<h1>Team Oliver's Classroom Adventure</h1><p>${key ? 'Answer key' : 'Worksheet'}</p>
        <h2>Spelling</h2><table><thead><tr><th>#</th><th>Word</th></tr></thead><tbody>${wordRows || '<tr><td colspan="2">No custom spelling list.</td></tr>'}</tbody></table>
        <h2>Questions</h2><table><thead><tr><th>#</th><th>Question</th><th>Answer</th></tr></thead><tbody>${qRows || '<tr><td colspan="3">No custom questions. Free-play quizzes stay in the game.</td></tr>'}</tbody></table>`);
    },
  };

  function boot() {
    if (!window.TeacherPack) return;
    const linked = TeacherPack.applyClassLink(game);
    if (!linked && TeacherPack.classOn('team')) game.apply(TeacherPack.classSettings('team'));
    TeacherPack.addButton(game);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
