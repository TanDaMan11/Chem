'use client'

import { useEffect, useMemo, useState } from 'react'
import { Activity, Atom, BookOpen, Check, ChevronDown, ChevronRight, CircleHelp, Clock3, Flame, FlaskConical, GraduationCap, Menu, MessageCircle, Orbit, RotateCcw, Send, Sparkles, Target, X, Zap, Droplets, Beaker, Trophy, ArrowRight, Lightbulb, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { allLessons, units, type Lesson } from '@/lib/curriculum'

type Progress = { completed: string[]; correct: number; attempts: number; missed: string[]; missedQuestions: string[] }
const initialProgress: Progress = { completed: [], correct: 0, attempts: 0, missed: [], missedQuestions: [] }
const iconMap: Record<string, typeof Atom> = { Atom, Orbit, FlaskConical, Droplets, Zap }
const elementData = [{ symbol: 'H', name: 'Hydrogen', p: 1 }, { symbol: 'C', name: 'Carbon', p: 6 }, { symbol: 'N', name: 'Nitrogen', p: 7 }, { symbol: 'O', name: 'Oxygen', p: 8 }, { symbol: 'Na', name: 'Sodium', p: 11 }, { symbol: 'Mg', name: 'Magnesium', p: 12 }, { symbol: 'Cl', name: 'Chlorine', p: 17 }, { symbol: 'Ca', name: 'Calcium', p: 20 }]
const shellPattern = (n: number) => { const result: number[] = []; for (const cap of [2, 8, 8, 2]) { const count = Math.min(cap, n); if (count) result.push(count); n -= count; } return result }

export default function ChemistryApp() {
  const [progress, setProgress] = useState<Progress>(initialProgress)
  const [activeId, setActiveId] = useState('particles')
  const [mobileNav, setMobileNav] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mode, setMode] = useState<'lesson' | 'practice' | 'quiz' | 'exam' | 'tools'>('lesson')
  const [difficulty, setDifficulty] = useState('All levels')
  const [reviewOnly, setReviewOnly] = useState(false)
  const [reviewQueue, setReviewQueue] = useState<string[]>([])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [showTutor, setShowTutor] = useState(false)
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([])
  const [question, setQuestion] = useState('')
  const [tutorBusy, setTutorBusy] = useState(false)
  const [tutorToken, setTutorToken] = useState<string | null>(null)
  const [tutorKeyInput, setTutorKeyInput] = useState('')
  const [element, setElement] = useState(elementData[3])
  const [formulaChoice, setFormulaChoice] = useState('')
  const [ph, setPh] = useState(7)
  const [energy, setEnergy] = useState(0)
  const [reaction, setReaction] = useState('')
  const [balanceInput, setBalanceInput] = useState('H2 + O2 → H2O')
  const [balanceResult, setBalanceResult] = useState('')
  const [examIndex, setExamIndex] = useState(0)
  const [examScore, setExamScore] = useState(0)
  const [examDone, setExamDone] = useState(false)

  useEffect(() => { try { const saved = window.localStorage.getItem('chemistry10-progress'); if (saved) setProgress({ ...initialProgress, ...JSON.parse(saved) }) } catch { /* Ignore invalid saved progress. */ } }, [])
  useEffect(() => { window.localStorage.setItem('chemistry10-progress', JSON.stringify(progress)) }, [progress])
  useEffect(() => {
    const savedToken = window.sessionStorage.getItem('pollinations-tutor-token')
    if (savedToken) { setTutorToken(savedToken); setTutorKeyInput(savedToken) }
  }, [])
  useEffect(() => { const openTutor = () => setShowTutor(true); window.addEventListener('open-chemistry-tutor', openTutor); return () => window.removeEventListener('open-chemistry-tutor', openTutor) }, [])
  const lesson = allLessons.find((item) => item.id === activeId) ?? allLessons[0]
  const unit = units.find((item) => item.id === lesson.unitId) ?? units[0]
  const practiceQuestions = useMemo(() => {
    let questions = lesson.practice
    if (reviewOnly) questions = questions.filter((item) => reviewQueue.includes(`${lesson.id}|${item.question}`))
    else if (mode === 'practice' && difficulty !== 'All levels') questions = questions.filter((item) => item.difficulty === difficulty)
    return questions
  }, [lesson, mode, difficulty, reviewOnly, reviewQueue])
  const currentQuestion = practiceQuestions[questionIndex % Math.max(practiceQuestions.length, 1)]
  const allPractice = allLessons.flatMap((item) => item.practice.map((q) => ({ ...q, lessonId: item.id })))
  const examQuestion = allPractice[examIndex % allPractice.length]
  const completion = Math.round((progress.completed.length / allLessons.length) * 100)
  const average = progress.attempts ? Math.round((progress.correct / progress.attempts) * 100) : 0

  function selectLesson(id: string) { setActiveId(id); setMode('lesson'); setReviewOnly(false); setReviewQueue([]); setQuestionIndex(0); setSelected(null); setMobileNav(false) }
  function answerPractice(index: number) {
    if (selected !== null || !currentQuestion) return
    setSelected(index)
    const correct = index === currentQuestion.answer
    const missedKey = `${lesson.id}|${currentQuestion.question}`
    setProgress((prev) => {
      const missedQuestions = correct ? prev.missedQuestions.filter((item) => item !== missedKey) : [...new Set([...prev.missedQuestions, missedKey])]
      return { ...prev, attempts: prev.attempts + 1, correct: prev.correct + (correct ? 1 : 0), missedQuestions, missed: [...new Set(missedQuestions.map((item) => item.split('|')[0]))] }
    })
  }
  function nextQuestion() {
    if (questionIndex + 1 >= practiceQuestions.length && reviewOnly) { setReviewOnly(false); setReviewQueue([]); setMode('lesson'); setQuestionIndex(0) }
    else { setQuestionIndex((n) => (n + 1) % Math.max(practiceQuestions.length, 1)) }
    setSelected(null)
  }
  function startReview() {
    const first = progress.missedQuestions[0]
    if (!first) return
    const lessonId = first.split('|')[0]
    setReviewQueue(progress.missedQuestions.filter((item) => item.startsWith(`${lessonId}|`)))
    setReviewOnly(true); setActiveId(lessonId); setMode('practice'); setQuestionIndex(0); setSelected(null); setMobileNav(false)
  }
  function startQuiz() { setReviewOnly(false); setReviewQueue([]); setMode('quiz'); setQuestionIndex(0); setSelected(null) }
  function finishLesson() { setProgress((p) => ({ ...p, completed: [...new Set([...p.completed, lesson.id])] })); setMode('practice') }
  function startExam() { setMode('exam'); setExamIndex(0); setExamScore(0); setExamDone(false) }
  function answerExam(index: number) { if (index === examQuestion.answer) setExamScore((s) => s + 1); if (examIndex + 1 >= 15) setExamDone(true); else setExamIndex((i) => i + 1) }
  function openMode(next: typeof mode) { setReviewOnly(false); setReviewQueue([]); setMode(next); setQuestionIndex(0); setSelected(null); setMobileNav(false) }
  function balanceEquation() {
    const normalized = balanceInput.replace(/→|=/g, '->')
    const halves = normalized.split('->')
    if (halves.length !== 2) { setBalanceResult('Enter one reaction using →, =, or -> between the reactants and products.'); return }
    const left = halves[0].split('+').map((formula) => formula.trim())
    const right = halves[1].split('+').map((formula) => formula.trim())
    const formulas = [...left, ...right]
    if (formulas.length < 2 || formulas.length > 4 || formulas.some((formula) => !formula || !/^([A-Z][a-z]?\d*)+$/.test(formula))) {
      setBalanceResult('Enter 2–4 simple chemical formulas (for example: Fe + O2 → Fe2O3). Keep subscripts as numbers.')
      return
    }
    const counts = formulas.map((formula) => {
      const atoms: Record<string, number> = {}
      for (const [, elementSymbol, count] of formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) atoms[elementSymbol] = (atoms[elementSymbol] ?? 0) + Number(count || 1)
      return atoms
    })
    const elements = [...new Set(counts.flatMap((atoms) => Object.keys(atoms)))]
    let best: number[] | null = null
    let bestTotal = Infinity
    const candidate: number[] = Array(formulas.length).fill(1)
    function search(position: number) {
      if (position === candidate.length) {
        if (candidate.reduce((sum, value) => sum + value, 0) >= bestTotal) return
        const balanced = elements.every((symbol) => counts.slice(0, left.length).reduce((sum, atoms, index) => sum + (atoms[symbol] ?? 0) * candidate[index], 0) === counts.slice(left.length).reduce((sum, atoms, index) => sum + (atoms[symbol] ?? 0) * candidate[left.length + index], 0))
        if (balanced) { best = [...candidate]; bestTotal = candidate.reduce((sum, value) => sum + value, 0) }
        return
      }
      for (let value = 1; value <= 12; value++) { candidate[position] = value; search(position + 1) }
    }
    search(0)
    if (!best) { setBalanceResult('No small whole-number balance found. Check the formulas and try again.'); return }
    const coefficients = best as number[]
    const formatSide = (side: string[], offset: number) => side.map((formula, index) => `${coefficients[offset + index] === 1 ? '' : coefficients[offset + index]}${formula}`).join(' + ')
    setBalanceResult(`Balanced: ${formatSide(left, 0)} → ${formatSide(right, left.length)}`)
  }
  function connectTutor() {
    const key = tutorKeyInput.trim()
    if (!key.startsWith('sk_')) {
      setMessages((current) => [...current, { role: 'assistant', content: 'Paste your Pollinations secret API key (it should start with sk_) first.' }])
      return
    }
    window.sessionStorage.setItem('pollinations-tutor-token', key)
    setTutorToken(key)
    setMessages((current) => [...current, { role: 'assistant', content: 'Pollinations API key saved for this browser session.' }])
  }
  function disconnectTutor() {
    window.sessionStorage.removeItem('pollinations-tutor-token')
    setTutorToken(null)
    setTutorKeyInput('')
    setMessages([])
  }
  async function sendTutor() {
    const text = question.trim(); if (!text || tutorBusy) return
    const next = [...messages, { role: 'user' as const, content: text }]; setMessages(next); setQuestion(''); setTutorBusy(true)
    try {
      if (!tutorToken) throw new Error('Connect your Pollinations account above to use the AI tutor.')
      const apiBase = 'https://gen.pollinations.ai'
      const catalogResponse = await fetch(`${apiBase}/text/models`)
      if (!catalogResponse.ok) throw new Error('Could not load available tutor models. Please try again shortly.')
      const catalog = await catalogResponse.json() as { id?: string; name?: string; paid_only?: boolean; free?: boolean; pricing?: Record<string, unknown> }[] | { data?: { id?: string; name?: string; paid_only?: boolean; free?: boolean; pricing?: Record<string, unknown> }[]; models?: { id?: string; name?: string; paid_only?: boolean; free?: boolean; pricing?: Record<string, unknown> }[] }
      const models = Array.isArray(catalog) ? catalog : catalog.data ?? catalog.models ?? []
      const numericPrices = (value: unknown): number[] => {
        if (typeof value === 'number') return [value]
        if (Array.isArray(value)) return value.flatMap(numericPrices)
        if (value && typeof value === 'object') return Object.values(value as Record<string, unknown>).flatMap(numericPrices)
        return []
      }
      const available = models.filter((item) => {
        const prices = numericPrices(item.pricing)
        return item.paid_only !== true && (item.free === true || (prices.length > 0 && prices.every((price) => price === 0)))
      })
      const model = available.find((item) => item.id || item.name)
      if (!model) throw new Error('No zero-cost text models are currently listed by Pollinations. Your lessons and practice are still available.')
      const system = `You are a careful, supportive Grade 10 chemistry tutor. The student is currently studying “${lesson.title}” in ${lesson.unitTitle}. Explain at a Grade 10 level with clear steps, units, and balanced equations. When the student asks for an answer or is stuck, give a useful hint first and invite them to reason it out before revealing the solution. If they explicitly ask for the full answer, show it step by step. Be accurate and do not guess: say when you are uncertain or when information is missing. Use plain text, readable chemical formulas, and distinguish coefficients from subscripts.`
      const response = await fetch(`${apiBase}/v1/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tutorToken}` },
        body: JSON.stringify({ model: model.id ?? model.name, messages: [{ role: 'system', content: system }, ...next.slice(-10)], temperature: 0.35, max_tokens: 700 }),
        signal: AbortSignal.timeout(25000),
      })
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) { disconnectTutor(); throw new Error('Your Pollinations authorization expired or was revoked. Connect your account again.') }
        if (response.status === 402) throw new Error('Your Pollinations balance or approved spending budget is insufficient for this request.')
        throw new Error(`Tutor service returned ${response.status}. Please try again shortly.`)
      }
      const data = await response.json() as { choices?: { message?: { content?: string } }[] }
      const answer = data.choices?.[0]?.message?.content
      if (!answer) throw new Error('The tutor returned an empty answer. Please try again.')
      setMessages([...next, { role: 'assistant', content: answer }])
    } catch (error) { setMessages([...next, { role: 'assistant', content: `${error instanceof Error ? error.message : 'Could not reach the tutor.'} Your lessons and practice are still available.` }]) }
    finally { setTutorBusy(false) }
  }

  return <div className="app-shell">
    <header className="topbar">
      <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(!mobileNav)}><Menu size={19} /></button>
      <button className="brand" onClick={() => openMode('lesson')}><span className="brand-mark"><Atom size={21} /></span><span>orbit<span className="brand-light">.learn</span></span></button>
      <div className="top-course"><span>SCIENCE</span><ChevronRight size={14} /><strong>Chemistry 10</strong></div>
      <div className="top-right"><div className="streak"><Flame size={15} /><span>Study streak</span><b>3 days</b></div><button className="tutor-top" onClick={() => setShowTutor(true)}><Sparkles size={15} /> Ask your tutor</button><div className="avatar">J</div></div>
    </header>
    <div className="workspace">
      <aside className={`sidebar ${sidebarOpen ? '' : 'sidebar-collapsed'} ${mobileNav ? 'mobile-open' : ''}`}>
        <div className="side-scroll"><div className="side-label">YOUR CLASS</div><button className={`nav-item ${mode === 'lesson' ? 'nav-selected' : ''}`} onClick={() => openMode('lesson')}><BookOpen size={17} /><span>My learning</span></button><button className={`nav-item ${mode === 'exam' ? 'nav-selected' : ''}`} onClick={startExam}><Target size={17} /><span>Exam mode</span><span className="new-pill">NEW</span></button>
          <div className="side-label topics-label">COURSE CONTENT <span>{progress.completed.length}/{allLessons.length}</span></div>
          {units.map((item, idx) => { const Icon = iconMap[item.icon] || Atom; return <section className="unit-group" key={item.id}><div className="unit-heading"><span className={`unit-icon ${item.color}`}><Icon size={15} /></span><span>{String(idx + 1).padStart(2, '0')}</span><strong>{item.title}</strong><ChevronDown size={13} /></div>{item.lessons.map((entry) => <button key={entry.id} className={`lesson-nav ${activeId === entry.id ? 'lesson-active' : ''}`} onClick={() => selectLesson(entry.id)}><span className="lesson-dot">{progress.completed.includes(entry.id) ? <Check size={11} /> : null}</span><span>{entry.title}</span>{entry.id.includes('tool') && <span className="tool-label">LAB</span>}</button>)}</section> })}
          {progress.missedQuestions.length > 0 && <button className="nav-item review-link" onClick={startReview}><RotateCcw size={16} /><span>Review missed</span><span className="review-count">{progress.missedQuestions.length}</span></button>}
        </div><div className="sidebar-bottom"><div className="progress-mini"><div className="progress-caption"><span>Course progress</span><b>{completion}%</b></div><div className="progress-track"><i style={{ width: `${completion}%` }} /></div><small>{progress.completed.length} of {allLessons.length} lessons complete</small></div><button className="collapse-button" onClick={() => setSidebarOpen(!sidebarOpen)}>{sidebarOpen ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}<span>Collapse menu</span></button></div>
      </aside>
      {mobileNav && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <main className="main-content">
        <div className="breadcrumb"><span>My learning</span><ChevronRight size={13} /><span>{lesson.unitTitle}</span><ChevronRight size={13} /><b>{lesson.title}</b></div>
        {mode === 'exam' ? <ExamView done={examDone} index={examIndex} score={examScore} question={examQuestion} onAnswer={answerExam} onRestart={startExam} /> : mode === 'practice' || mode === 'quiz' ? <PracticeView lesson={lesson} unitTitle={lesson.unitTitle} mode={mode} questions={practiceQuestions} question={currentQuestion} index={questionIndex} selected={selected} difficulty={difficulty} setDifficulty={setDifficulty} onAnswer={answerPractice} onNext={nextQuestion} onLesson={() => openMode('lesson')} /> : <>
          <div className="welcome-row"><div><div className="eyebrow"><span className={`eyebrow-dot ${lesson.color}`} /> UNIT {String(units.findIndex((u) => u.id === lesson.unitId) + 1).padStart(2, '0')} <span className="eyebrow-separator">/</span> {lesson.level.toUpperCase()}</div><h1>{lesson.title}</h1><p className="lesson-intro">{lesson.intro}</p><div className="lesson-meta"><span><Clock3 size={14} /> {lesson.minutes} min</span><span><BookOpen size={14} /> {lesson.sections.length || 1} learning sections</span>{progress.completed.includes(lesson.id) && <span className="completed-meta"><Check size={14} /> Completed</span>}</div></div><div className="orbital-graphic" aria-hidden="true"><div className="orbit-ring ring-one"/><div className="orbit-ring ring-two"/><div className="orbit-ring ring-three"/><span className="orbit-dot dot-one"/><span className="orbit-dot dot-two"/><span className="orbit-dot dot-three"/><div className="orbit-center"><Atom size={35} /></div></div></div>
          <div className="tab-row"><button className="tab active-tab" onClick={() => openMode('lesson')}><BookOpen size={15} /> Lesson</button><button className="tab" onClick={() => openMode('practice')}><Target size={15} /> Practice <span>{lesson.practice.length || 'LAB'}</span></button><button className="tab" onClick={startQuiz}><GraduationCap size={15} /> Quiz</button>{lesson.id.includes('tool') && <button className="tab" onClick={() => openMode('tools')}><FlaskConical size={15} /> Interactive tool</button>}</div>
          {lesson.id.includes('-tool') && <InteractiveTool lesson={lesson} element={element} setElement={setElement} formulaChoice={formulaChoice} setFormulaChoice={setFormulaChoice} ph={ph} setPh={setPh} energy={energy} setEnergy={setEnergy} reaction={reaction} setReaction={setReaction} balanceInput={balanceInput} setBalanceInput={setBalanceInput} balanceResult={balanceResult} balanceEquation={balanceEquation} />}
          <div className="lesson-layout"><div className="lesson-body">{lesson.sections.map((section, idx) => <article className="content-section" key={section.heading}><div className="section-number">{String(idx + 1).padStart(2, '0')}</div><div className="section-copy"><h2>{section.heading}</h2><p>{section.body}</p>{section.example && <div className="example-box"><span className="example-mark">i</span><div><strong>Let&apos;s see it</strong><p>{section.example}</p></div></div>}{lesson.id === 'particles' && idx === 2 && <BohrVisual electrons={8} />}{lesson.id === 'bond-types' && idx === 4 && <ShapeCards />}{lesson.id === 'energy-basics' && idx === 2 && <EnergyDiagram delta={-45} />}</div></article>)}<div className="lesson-footer"><div><span className="footer-check"><Check size={15} /></span><div><b>That&apos;s the idea.</b><span>Ready to see what you remember?</span></div></div><button className="primary-button" onClick={finishLesson}>Continue to practice <ArrowRight size={16} /></button></div></div><aside className="right-rail"><div className="rail-card learn-card"><div className="rail-icon"><Lightbulb size={17} /></div><div className="rail-label">QUICK RECALL</div><h3>Remember this</h3><p>{lesson.id === 'particles' ? 'Atomic number = protons. Mass number = protons + neutrons.' : lesson.id === 'balancing' ? 'Change coefficients to balance; never change subscripts.' : lesson.id === 'ph' ? 'One pH step = a tenfold change in [H⁺].' : lesson.id === 'energy-basics' ? 'ΔH = H(products) − H(reactants). Exothermic means ΔH is negative.' : 'Think about what the electrons are doing. That usually reveals the chemistry.'}</p></div><div className="rail-card"><div className="rail-label">YOUR MOMENTUM</div><div className="stat-line"><Activity size={16} /><span>Lessons done</span><b>{progress.completed.length}</b></div><div className="stat-line"><Trophy size={16} /><span>Practice accuracy</span><b>{average}%</b></div><div className="stat-line"><CircleHelp size={16} /><span>Needs another look</span><b>{progress.missed.length}</b></div><button className="rail-link" onClick={() => progress.missed.length ? (selectLesson(progress.missed[0]), openMode('practice')) : openMode('practice')}>{progress.missed.length ? 'Review missed questions' : 'Keep practicing'} <ArrowRight size={13} /></button></div><button className="ask-card" onClick={() => setShowTutor(true)}><span className="ask-spark"><Sparkles size={18} /></span><span><b>Stuck on something?</b><small>Your chemistry tutor can help.</small></span><ChevronRight size={17} /></button></aside></div>
        </>}
      </main>
      {showTutor && <TutorPanel messages={messages} setMessages={setMessages} question={question} setQuestion={setQuestion} busy={tutorBusy} onSend={sendTutor} lesson={lesson} connected={Boolean(tutorToken)} apiKey={tutorKeyInput} onApiKeyChange={setTutorKeyInput} onConnect={connectTutor} onDisconnect={disconnectTutor} onClose={() => setShowTutor(false)} />}
    </div>
  </div>
}

function PracticeView({ lesson, unitTitle, mode, questions, question, index, selected, difficulty, setDifficulty, onAnswer, onNext, onLesson }: { lesson: Lesson; unitTitle: string; mode: 'practice' | 'quiz'; questions: Lesson['practice']; question?: Lesson['practice'][number]; index: number; selected: number | null; difficulty: string; setDifficulty: (x: string) => void; onAnswer: (x: number) => void; onNext: () => void; onLesson: () => void }) {
  const [revealed, setRevealed] = useState(false)
  useEffect(() => setRevealed(false), [index, lesson.id, mode])
  if (!questions.length) return <div className="practice-wrap"><button className="back-link" onClick={onLesson}>← Back to lesson</button><div className="practice-card empty-practice"><span className="practice-icon"><Beaker size={22} /></span><h2>Build your model first</h2><p>This lesson is an interactive lab. Try the tool above, then head to a core lesson for a quiz.</p><button className="primary-button" onClick={onLesson}>Back to lesson <ArrowRight size={15} /></button></div></div>
  if (!question) return <div className="practice-wrap"><div className="practice-card"><h2>No questions at this level yet</h2><p>Choose another difficulty.</p></div></div>
  return <div className="practice-wrap"><button className="back-link" onClick={onLesson}>← Back to lesson</button><div className="practice-top"><div><div className="eyebrow">{mode === 'quiz' ? 'TOPIC QUIZ' : 'PRACTICE'} · {unitTitle.toUpperCase()}</div><h1>{mode === 'quiz' ? 'Quick knowledge check' : 'Let’s practice'}</h1><p>{mode === 'quiz' ? 'A quick check on the key ideas from this lesson.' : 'Take your time. Every answer comes with a clear explanation.'}</p></div><div className="practice-progress-label">QUESTION <b>{index + 1}</b><span>/ {questions.length}</span></div></div>{mode === 'practice' && <div className="difficulty-row"><span>Choose a level</span>{['All levels', 'Easy', 'Medium', 'Hard'].map((x) => <button className={difficulty === x ? 'difficulty-active' : ''} key={x} onClick={() => setDifficulty(x)}>{x}</button>)}</div>}<div className="practice-card"><div className="question-meta"><span className="question-number">Q{String(index + 1).padStart(2, '0')}</span><span className={`difficulty-tag ${question.difficulty.toLowerCase()}`}>{question.difficulty}</span></div><h2>{question.question}</h2><div className="answer-list">{question.choices.map((choice, i) => <button disabled={selected !== null} className={`answer-choice ${selected === i ? i === question.answer ? 'answer-right' : 'answer-wrong' : selected !== null && i === question.answer ? 'answer-right' : ''}`} onClick={() => onAnswer(i)} key={choice}><span className="choice-letter">{String.fromCharCode(65 + i)}</span><span>{choice}</span>{selected !== null && i === question.answer && <Check size={17} />}{selected === i && i !== question.answer && <X size={17} />}</button>)}</div>{selected !== null && <div className={`answer-explanation ${selected === question.answer ? 'explanation-right' : 'explanation-wrong'}`}><div className="explanation-title">{selected === question.answer ? <><Check size={16} /> Exactly right</> : <><Lightbulb size={16} /> Not quite — here&apos;s why</>}</div><p>{question.why}</p></div>}{selected === null && <button className="hint-link" onClick={() => setRevealed(!revealed)}><Lightbulb size={14} /> {revealed ? 'Hide hint' : 'Need a hint?'}</button>}{revealed && selected === null && <div className="hint-box">Start with what the question gives you. Recall the key relationship from the lesson, then work one step at a time.</div>}{selected !== null && <button className="primary-button next-question" onClick={onNext}>{index + 1 === questions.length ? 'Practice again' : 'Next question'} <ArrowRight size={15} /></button>}</div><div className="practice-bottom"><span><Sparkles size={15} /> Learning sticks when you explain the “why.”</span><button onClick={() => window.dispatchEvent(new CustomEvent('open-chemistry-tutor'))}>Ask the tutor <ArrowRight size={13} /></button></div></div>
}

function ExamView({ done, index, score, question, onAnswer, onRestart }: { done: boolean; index: number; score: number; question: { question: string; choices: string[]; answer: number; why: string; difficulty: string; lessonId: string }; onAnswer: (x: number) => void; onRestart: () => void }) {
  const [selected, setSelected] = useState<number | null>(null)
  useEffect(() => setSelected(null), [index])
  return <div className="practice-wrap exam-wrap"><div className="practice-top"><div><div className="eyebrow">ALL FIVE UNITS · 15 QUESTIONS</div><h1>Exam practice</h1><p>A mixed review, with topics chosen across your course.</p></div><div className="exam-score"><b>{score}</b><span>correct</span></div></div>{done ? <div className="practice-card result-card"><span className="result-icon"><Trophy size={28} /></span><div className="eyebrow">EXAM COMPLETE</div><h2>{score} out of 15</h2><p>{score >= 12 ? 'Excellent work. Your foundations are coming together.' : score >= 8 ? 'Good progress. Review a couple of topics and give it another go.' : 'Every attempt helps. Revisit the lessons you found challenging.'}</p><button className="primary-button" onClick={onRestart}>Try again <RotateCcw size={15} /></button></div> : <div className="practice-card"><div className="exam-progress"><span style={{ width: `${(index + 1) / 15 * 100}%` }} /></div><div className="question-meta"><span className="question-number">Q{String(index + 1).padStart(2, '0')}</span><span className="difficulty-tag medium">MIXED REVIEW</span></div><h2>{question.question}</h2><div className="answer-list">{question.choices.map((choice, i) => <button className="answer-choice" disabled={selected !== null} onClick={() => { setSelected(i); onAnswer(i) }} key={choice}><span className="choice-letter">{String.fromCharCode(65 + i)}</span><span>{choice}</span></button>)}</div><p className="exam-note">Your score updates as you go. Full explanations are available in each lesson&apos;s practice.</p></div>}</div>
}

function TutorPanel({ messages, setMessages, question, setQuestion, busy, onSend, lesson, connected, apiKey, onApiKeyChange, onConnect, onDisconnect, onClose }: { messages: { role: 'user' | 'assistant'; content: string }[]; setMessages: (x: { role: 'user' | 'assistant'; content: string }[]) => void; question: string; setQuestion: (x: string) => void; busy: boolean; onSend: () => void; lesson: Lesson; connected: boolean; apiKey: string; onApiKeyChange: (value: string) => void; onConnect: () => void; onDisconnect: () => void; onClose: () => void }) {
  return <><button className="tutor-backdrop" aria-label="Close tutor" onClick={onClose} /><aside className="tutor-panel"><div className="tutor-header"><div className="tutor-title-icon"><Sparkles size={19} /></div><div><b>Your chemistry tutor</b><small>Grade 10 · Here to help</small></div>{connected ? <button className="tutor-auth-button" onClick={onDisconnect}>Disconnect</button> : <><input className="tutor-key-input" aria-label="Pollinations API key" type="password" placeholder="Paste sk_ API key" value={apiKey} onChange={(e) => onApiKeyChange(e.target.value)} /><button className="tutor-auth-button" onClick={onConnect}>Save key</button></>}<button className="icon-button" aria-label="Close tutor" onClick={onClose}><X size={18} /></button></div><div className="tutor-context"><span className="context-pulse" /> {connected ? 'Pollinations connected' : 'Connect Pollinations to enable AI'} · Studying <b>{lesson.title}</b></div><div className="tutor-conversation">{messages.length === 0 ? <div className="tutor-welcome"><span className="welcome-orb"><Atom size={28} /></span><h3>Let&apos;s figure it out together.</h3><p>I&apos;ll start with a hint, then work through the chemistry step by step. Ask me about <b>{lesson.title.toLowerCase()}</b> or anything else in your course.</p><div className="suggested-questions">{['Can you explain this simply?', 'Give me a hint, not the answer', 'Walk me through an example'].map((text) => <button onClick={() => setQuestion(text)} key={text}>{text} <ArrowRight size={12} /></button>)}</div></div> : messages.map((m, i) => <div className={`chat-message ${m.role}`} key={`${i}-${m.role}`}><span className="chat-avatar">{m.role === 'assistant' ? <Sparkles size={13} /> : 'J'}</span><p>{m.content}</p></div>)}{busy && <div className="chat-message assistant"><span className="chat-avatar"><Sparkles size={13} /></span><p className="typing-dots"><i /><i /><i /></p></div>}</div><div className="tutor-compose"><div className="tutor-hint"><Lightbulb size={13} /> I&apos;ll offer a hint before the full solution.</div><div className="compose-box"><textarea aria-label="Ask your chemistry tutor" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask a chemistry question…" rows={2} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) { e.preventDefault(); onSend() } }} /><button aria-label="Send question" disabled={!question.trim() || busy} onClick={onSend}><Send size={16} /></button></div><div className="tutor-disclaimer">AI can make mistakes. Check important answers with your lesson.</div></div></aside></>
}


function BohrVisual({ electrons }: { electrons: number }) { const shells = shellPattern(electrons); return <div className="bohr-visual"><div className="bohr-atom">{shells.map((count, ring) => <div className="bohr-shell" key={ring} style={{ width: 78 + ring * 49, height: 78 + ring * 49 }}><span className="shell-electrons" style={{ '--count': count } as React.CSSProperties}>{Array.from({ length: count }, (_, i) => <i key={i} style={{ transform: `rotate(${(360 / count) * i}deg) translateY(-${39 + ring * 24}px)` }} />)}</span></div>)}<div className="nucleus"><b>O</b><small>8p · 8n</small></div></div><div className="bohr-legend"><b>Oxygen · 8 e⁻</b><span>1st shell: 2</span><span>2nd shell: 6 valence e⁻</span></div></div> }
function ShapeCards() { return <div className="shape-grid">{[{ formula: 'CO₂', shape: 'Linear', model: 'O=C=O' }, { formula: 'H₂O', shape: 'Bent', model: 'H–O–H' }, { formula: 'NH₃', shape: 'Trigonal pyramidal', model: '3 bonds · 1 lone pair' }, { formula: 'CH₄', shape: 'Tetrahedral', model: '4 single bonds' }].map((x) => <div className="shape-card" key={x.formula}><b>{x.formula}</b><span>{x.shape}</span><small>{x.model}</small></div>)}</div> }
function EnergyDiagram({ delta }: { delta: number }) { return <div className="energy-card"><div className="energy-axis"><span>Energy</span><div className="energy-plot"><div className="energy-path"><i /><b /></div><div className="energy-reactants">Reactants</div><div className="energy-products">Products</div></div></div><div className="energy-caption"><span>Reaction progress</span><b>ΔH = {delta} kJ · Exothermic</b></div></div> }
function InteractiveTool(props: { lesson: Lesson; element: typeof elementData[number]; setElement: (x: typeof elementData[number]) => void; formulaChoice: string; setFormulaChoice: (x: string) => void; ph: number; setPh: (x: number) => void; energy: number; setEnergy: (x: number) => void; reaction: string; setReaction: (x: string) => void; balanceInput: string; setBalanceInput: (x: string) => void; balanceResult: string; balanceEquation: () => void }) {
  const { lesson, element, setElement, formulaChoice, setFormulaChoice, ph, setPh, energy, setEnergy, reaction, setReaction, balanceInput, setBalanceInput, balanceResult, balanceEquation } = props
  const shells = shellPattern(element.p); const isBohr = lesson.id === 'bohr'; const isFormula = lesson.id === 'formula-tool'; const isPH = lesson.id === 'ph-tool'; const isEnergy = lesson.id === 'energy-tool'
  return <div className="tool-panel"><div className="tool-heading"><span className="tool-heading-icon"><Beaker size={17} /></span><div><div className="eyebrow">INTERACTIVE LAB</div><h2>{lesson.title}</h2><p>{lesson.intro}</p></div></div>{isBohr ? <div className="tool-body bohr-tool"><label>Choose an element <select value={element.symbol} onChange={(e) => setElement(elementData.find((x) => x.symbol === e.target.value) || elementData[3])}>{elementData.map((x) => <option key={x.symbol} value={x.symbol}>{x.name} ({x.symbol}) · {x.p} electrons</option>)}</select></label><div className="bohr-visual"><div className="bohr-atom">{shells.map((count, ring) => <div className="bohr-shell" key={ring} style={{ width: 80 + ring * 51, height: 80 + ring * 51 }}><span className="shell-electrons">{Array.from({ length: count }, (_, i) => <i key={i} style={{ transform: `rotate(${(360 / count) * i}deg) translateY(-${40 + ring * 25}px)` }} />)}</span></div>)}<div className="nucleus"><b>{element.symbol}</b><small>{element.p}p</small></div></div><div className="bohr-legend"><b>{element.name}</b><span>{shells.map((x, i) => `Shell ${i + 1}: ${x}`).join(' · ')}</span><span>{shells[shells.length - 1]} valence electron{shells[shells.length - 1] !== 1 ? 's' : ''}</span></div></div></div> : null}
    {isFormula ? <div className="tool-body"><p className="tool-question">Select the correct formula for aluminum oxide (Al³⁺ and O²⁻):</p><div className="formula-options">{['AlO', 'Al₂O₃', 'Al₃O₂', 'AlO₃'].map((x) => <button className={`formula-option ${formulaChoice === x ? x === 'Al₂O₃' ? 'option-correct' : 'option-wrong' : ''}`} key={x} onClick={() => setFormulaChoice(x)}>{x}</button>)}</div>{formulaChoice && <div className={`tool-feedback ${formulaChoice === 'Al₂O₃' ? 'feedback-good' : 'feedback-bad'}`}>{formulaChoice === 'Al₂O₃' ? 'Correct. Two Al³⁺ ions (+6) balance three O²⁻ ions (−6).' : 'Not quite. Find the smallest ratio where total positive and negative charges cancel.'}</div>}<div className="formula-challenge"><strong>Your turn: calcium nitrate</strong><p>Combine Ca²⁺ with nitrate NO₃⁻. What formula makes a neutral compound?</p><button onClick={() => setFormulaChoice('Ca(NO₃)₂')} className="text-answer">Show worked answer</button>{formulaChoice === 'Ca(NO₃)₂' && <div className="tool-feedback feedback-good">Ca(NO₃)₂ — one Ca²⁺ balances two nitrate ions (2 × −1). Parentheses keep the polyatomic ion together.</div>}</div></div> : null}
    {lesson.id === 'reaction-tool' ? <div className="tool-body"><p className="tool-question">Balance the equation (coefficients only):</p><div className="balance-row"><input aria-label="Chemical equation" value={balanceInput} onChange={(e) => setBalanceInput(e.target.value)} /><button className="primary-button" onClick={balanceEquation}>Check balance</button></div><div className="balance-examples"><span>Try:</span>{['CH4 + O2 → CO2 + H2O', 'Fe + O2 → Fe2O3', 'N2 + H2 → NH3'].map((x) => <button key={x} onClick={() => { setBalanceInput(x); setReaction(x) }}>{x}</button>)}</div>{balanceResult && <div className="tool-feedback feedback-good">{balanceResult}</div>}<div className="tool-question spaced">Identify the reaction pattern:</div><div className="formula-options">{['Synthesis', 'Decomposition', 'Single replacement', 'Double replacement', 'Combustion', 'Neutralization'].map((x) => <button className={`formula-option ${reaction === x ? 'option-correct' : ''}`} onClick={() => setReaction(x)} key={x}>{x}</button>)}</div>{reaction && <div className="tool-feedback feedback-good">{reaction} {reaction === 'Combustion' ? 'typically combines a fuel with oxygen; hydrocarbons produce CO₂ and H₂O.' : reaction === 'Neutralization' ? 'is acid + base → salt + water.' : 'is a reaction family identified by its reactant and product pattern.'}</div>}</div> : null}
    {isPH ? <div className="tool-body"><div className="ph-readout"><span className={ph < 7 ? 'acid-text' : ph > 7 ? 'base-text' : ''}>pH {ph}</span><b>{ph < 7 ? 'Acidic' : ph > 7 ? 'Basic' : 'Neutral'}</b><small>{ph < 7 ? `Hydrogen ion concentration: 10⁻${ph} mol/L` : ph === 7 ? 'At 25°C, neutral water has equal [H⁺] and [OH⁻].' : `Hydrogen ion concentration: 10⁻${ph} mol/L`}</small></div><input className="ph-slider" aria-label="pH level" type="range" min="0" max="14" value={ph} onChange={(e) => setPh(Number(e.target.value))} style={{ '--ph-progress': `${ph / 14 * 100}%` } as React.CSSProperties} /><div className="ph-numbers">{Array.from({ length: 15 }, (_, i) => <button className={ph === i ? 'ph-current' : ''} onClick={() => setPh(i)} key={i}>{i}</button>)}</div><div className="ph-examples"><span>Battery acid</span><span>Pure water</span><span>Oven cleaner</span></div><p className="ph-note"><Lightbulb size={15} /> Each step toward 0 is 10× more acidic; each step toward 14 is 10× more basic.</p></div> : null}
    {isEnergy ? <div className="tool-body"><div className="energy-controls"><label>Product energy <b>{100 + energy} kJ</b><input type="range" min="-60" max="60" value={energy} onChange={(e) => setEnergy(Number(e.target.value))} /></label><label>Activation energy <b>80 kJ</b><input type="range" min="40" max="120" defaultValue="80" /></label></div><div className="energy-explorer"><div className="energy-axis"><span>Energy (kJ)</span><div className="energy-plot"><div className={`energy-path ${energy >= 0 ? 'endothermic-path' : ''}`}><i /><b /></div><div className="energy-reactants">Reactants · 100</div><div className="energy-products" style={{ top: `${Math.max(55, 84 - energy / 5)}%` }}>Products · {100 + energy}</div></div></div></div><div className="energy-result"><span>ΔH = {energy > 0 ? '+' : ''}{energy} kJ</span><b>{energy < 0 ? 'Exothermic · releases energy' : energy > 0 ? 'Endothermic · absorbs energy' : 'No net enthalpy change'}</b></div><p className="ph-note"><Lightbulb size={15} /> A catalyst lowers the peak (activation energy) but does not change ΔH.</p></div> : null}
  </div>
}
