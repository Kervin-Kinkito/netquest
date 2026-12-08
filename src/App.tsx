import { useEffect, useState } from 'react'
import { BrowserRouter, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { Activity, ArrowDownUp, ArrowRight, Award, BookOpen, Check, ChevronRight, CircleHelp, Clock3, Flame, Layers3, LayoutDashboard, LockKeyhole, Network, Play, Settings2, ShieldCheck, Sparkles, Target, TerminalSquare, Trophy, Wifi, Zap } from 'lucide-react'
import { createClient } from '@supabase/supabase-js'
import { curriculum } from './curriculum'
import './App.css'

const topics = curriculum.map(topic => topic.title)
type StudyState = { xp: number; completed: number[]; streak: number; lastStudy: string; lastLesson: string; seconds: number; favorites: number[]; difficult: number[]; arenaCorrect: number; arenaTotal: number; bestTime: number | null }
const initialState: StudyState = { xp: 0, completed: [], streak: 0, lastStudy: '', lastLesson: '', seconds: 0, favorites: [], difficult: [], arenaCorrect: 0, arenaTotal: 0, bestTime: null }
const cards = [
  ['What does a router do?', 'Forwards packets between networks using a routing table.'],
  ['What is a VLAN?', 'A logical Layer 2 broadcast domain, independent of physical switch location.'],
  ['What does CIDR /24 mean?', 'The first 24 bits of an IPv4 address identify the network.'],
  ['What is the purpose of STP?', 'To prevent Layer 2 switching loops by blocking redundant paths.'],
]
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const supabase = url && key ? createClient(url, key) : null

function loadState(): StudyState {
  try { return { ...initialState, ...JSON.parse(localStorage.getItem('netquest-progress') || '{}') } }
  catch (error) { console.error('Unable to load saved progress:', error); return initialState }
}
function dayString(date = new Date()) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` }
function currentStreak(state: StudyState) {
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1)
  return state.lastStudy === dayString() || state.lastStudy === dayString(yesterday) ? state.streak : 0
}
function recordStudy(state: StudyState, xp: number, seconds: number): StudyState {
  const today = dayString()
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1)
  return { ...state, xp: state.xp + xp, seconds: state.seconds + seconds, lastStudy: today, streak: state.lastStudy === today ? state.streak : state.lastStudy === dayString(yesterday) ? state.streak + 1 : 1 }
}
function Progress({ value, color = 'purple' }: { value: number; color?: string }) {
  return <div className={`progress ${color}`}><span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>
}
function IconBox({ children, color = 'purple' }: { children: React.ReactNode; color?: string }) {
  return <div className={`icon-box ${color}`}>{children}</div>
}
function App() {
  const [state, setState] = useState<StudyState>(loadState)
  const [sessionEmail, setSessionEmail] = useState<string | null>(null)
  const [syncError, setSyncError] = useState('')
  const [syncReady, setSyncReady] = useState(false)
  useEffect(() => { localStorage.setItem('netquest-progress', JSON.stringify(state)) }, [state])
  useEffect(() => {
    if (!supabase) return
    const client = supabase
    const applySession = async (email: string | null, id?: string) => {
      setSessionEmail(email); setSyncReady(false)
      if (!id) return
      const { data, error } = await client.from('user_progress').select('data').eq('user_id', id).maybeSingle()
      if (error) { setSyncError(error.message); return }
      if (data?.data) setState({ ...initialState, ...data.data })
      setSyncReady(true)
    }
    client.auth.getSession().then(({ data, error }) => {
      if (error) setSyncError(error.message)
      else void applySession(data.session?.user.email ?? null, data.session?.user.id)
    })
    const { data: subscription } = client.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => { void applySession(session?.user.email ?? null, session?.user.id) }, 0)
    })
    return () => subscription.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!supabase || !sessionEmail || !syncReady) return
    const client = supabase
    const timer = setTimeout(async () => {
      const { data, error } = await client.auth.getUser()
      if (error) { setSyncError(error.message); return }
      if (!data.user) return
      const result = await client.from('user_progress').upsert({ user_id: data.user.id, data: state, updated_at: new Date().toISOString() })
      if (result.error) setSyncError(result.error.message)
      else setSyncError('')
    }, 700)
    return () => clearTimeout(timer)
  }, [state, sessionEmail, syncReady])

  return <BrowserRouter><div className="app-shell">
    <aside className="sidebar">
      <NavLink className="brand" to="/"><span className="brand-mark"><Network size={20} /></span><span>net<span>quest</span><small>YOUR CCNA JOURNEY</small></span></NavLink>
      <div className="side-label">YOUR WORKSPACE</div>
      <nav className="nav">
        <NavLink end to="/"><LayoutDashboard size={18} /> Dashboard</NavLink>
        <NavLink to="/path"><Layers3 size={18} /> Learning path</NavLink>
        <NavLink to="/arena"><Target size={18} /> Subnetting arena <span className="nav-new">NEW</span></NavLink>
        <NavLink to="/flashcards"><BookOpen size={18} /> Flashcards</NavLink>
        <NavLink to="/exam"><ShieldCheck size={18} /> Mock exams</NavLink>
        <NavLink to="/analytics"><Activity size={18} /> Analytics</NavLink>
      </nav>
      <div className="sidebar-bottom"><div className="side-promo"><div className="promo-icon"><Sparkles size={18} /></div><strong>Small steps. Big wins.</strong><p>A little practice every day goes a long way.</p><NavLink to="/path">Explore your path <ArrowRight size={14} /></NavLink></div><NavLink className="settings-link" to="/account"><Settings2 size={17} /> Account & settings <ChevronRight size={16} /></NavLink></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumbs">LEARN <ChevronRight size={13} /> <span>YOUR DASHBOARD</span></div><div className="top-actions"><span className="top-stat flame"><Flame size={17} fill="currentColor" /> {currentStreak(state)}</span><span className="top-stat lightning"><Zap size={17} fill="currentColor" /> {state.xp} XP</span><NavLink to="/account" className="avatar" aria-label="Account">N</NavLink></div></header>
      {syncError && <div className="error-banner" role="alert">Sync error: {syncError}</div>}
      <Routes>
        <Route path="/" element={<Dashboard state={state} />} />
        <Route path="/path" element={<LearningPath state={state} />} />
        <Route path="/lesson" element={<LessonRoute state={state} setState={setState} />} />
        <Route path="/lesson/:topic" element={<LessonRoute state={state} setState={setState} />} />
        <Route path="/arena" element={<Arena state={state} setState={setState} />} />
        <Route path="/flashcards" element={<Flashcards state={state} setState={setState} />} />
        <Route path="/exam" element={<Exam />} />
        <Route path="/analytics" element={<Analytics state={state} />} />
        <Route path="/account" element={<Account email={sessionEmail} />} />
      </Routes>
      <footer>Built for curious minds. <span>Keep going, you’ve got this.</span> <span className="footer-right">NETQUEST · CCNA STUDY COMPANION</span></footer>
    </main>
    <nav className="mobile-nav"><NavLink end to="/"><LayoutDashboard /><span>Home</span></NavLink><NavLink to="/path"><Layers3 /><span>Path</span></NavLink><NavLink to="/arena"><Target /><span>Arena</span></NavLink><NavLink to="/flashcards"><BookOpen /><span>Cards</span></NavLink><NavLink to="/exam"><ShieldCheck /><span>Exams</span></NavLink><NavLink to="/account"><Settings2 /><span>Account</span></NavLink></nav>
  </div></BrowserRouter>
}

function Dashboard({ state }: { state: StudyState }) {
  const navigate = useNavigate()
  const level = Math.floor(state.xp / 500) + 1
  const completedCount = curriculum.filter((_, i) => state.completed.includes(i)).length
  const mastery = Math.round(completedCount / topics.length * 100)
  const nextIndex = curriculum.findIndex((_, i) => !state.completed.includes(i))
  const currentIndex = nextIndex === -1 ? 0 : nextIndex
  const current = curriculum[currentIndex]
  return <div className="page dashboard">
    <div className="welcome"><div><div className="eyebrow"><span className="status-dot" /> YOUR LEARNING DASHBOARD</div><h1>Ready to level up?</h1><p>Every great network starts with the fundamentals. Let’s get to work.</p></div><span className="date-pill"><span>✦</span> YOUR CCNA JOURNEY</span></div>
    <div className="dashboard-grid">
      <div className="main-column">
        <section className="hero-card"><div className="hero-content"><div className="hero-kicker"><span>✦</span> YOUR NEXT CHAPTER AWAITS</div><h2>Build skills.<br /><em>Make connections.</em></h2><p>One lesson at a time, you’re getting closer to becoming a networking pro.</p><button className="primary-button" onClick={() => navigate(`/lesson/${currentIndex}`)}><Play size={16} fill="currentColor" /> {nextIndex === -1 ? 'Practice again' : completedCount ? 'Continue learning' : 'Start learning'} <ArrowRight size={16} /></button><div className="hero-meta"><span><Clock3 size={14} /> 5 MIN LESSON</span><i /> <span><Zap size={14} /> EARN UP TO {current.questions.length * 10 + 50} XP</span></div></div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="art-line a" /><div className="art-line b" /><div className="art-line c" /><div className="art-node n1"><Wifi /></div><div className="art-node n2"><Network /></div><div className="art-node n3"><TerminalSquare /></div><div className="art-center"><div><Network size={42} /></div></div><span className="art-spark s1">✦</span><span className="art-spark s2">✧</span><span className="art-spark s3">✦</span></div></section>
        <div className="section-title"><div><div className="eyebrow">THE BIG PICTURE</div><h2>Your progress <span>✦</span></h2></div><NavLink to="/analytics">View analytics <ArrowRight size={15} /></NavLink></div>
        <div className="metrics"><div className="metric"><IconBox color="orange"><Flame size={19} /></IconBox><span>DAILY STREAK</span><strong>{currentStreak(state)} <small>days</small></strong><p>Keep the momentum going</p></div><div className="metric"><IconBox color="yellow"><Zap size={19} /></IconBox><span>TOTAL XP</span><strong>{state.xp.toLocaleString()} <small>XP</small></strong><p>Every answer counts</p></div><div className="metric"><IconBox color="blue"><Clock3 size={19} /></IconBox><span>STUDY TIME</span><strong>{Math.floor(state.seconds / 60)} <small>min</small></strong><p>Time well spent</p></div><div className="metric"><IconBox color="green"><Target size={19} /></IconBox><span>PATH PROGRESS</span><strong>{mastery}<small>%</small></strong><p>Across your learning path</p></div></div>
        <div className="section-title path-title"><div><div className="eyebrow">PICK UP WHERE YOU LEFT OFF</div><h2>Your learning path <span>✦</span></h2></div><NavLink to="/path">View full path <ArrowRight size={15} /></NavLink></div>
        <section className="path-preview"><div className="path-top"><div className="path-icon"><Network size={23} /></div><div className="path-heading"><span>SECTION {String(currentIndex + 1).padStart(2, '0')} <i /> {current.title.toUpperCase()}</span><h3>{current.lesson}</h3><p>{current.summary}</p></div><span className="in-progress">{nextIndex === -1 ? 'COMPLETED' : 'READY TO START'}</span></div><div className="path-progress-row"><span>Path progress</span><strong>{completedCount} / {topics.length} sections</strong></div><Progress value={mastery} /><div className="path-footer"><div className="lesson-mini"><span className="lesson-play"><Play size={15} fill="currentColor" /></span><div><strong>{current.lesson}</strong><small>Lesson · 5 min</small></div></div><button onClick={() => navigate(`/lesson/${currentIndex}`)}>{nextIndex === -1 ? 'Practice' : 'Start lesson'} <ArrowRight size={15} /></button></div></section>
      </div>
      <div className="right-column">
        <section className="level-card"><div className="card-heading"><span>YOUR LEVEL</span><Award size={17} /></div><div className="level-center"><div className="level-emblem"><span>✦</span><strong>{level}</strong></div><h3>Network Explorer</h3><p>Every expert starts somewhere.</p></div><div className="level-progress"><span>Level {level}</span><span>{state.xp % 500} / 500 XP</span></div><Progress value={(state.xp % 500) / 5} /><p className="level-note">{500 - state.xp % 500} XP to your next level <Sparkles size={13} /></p></section>
        <section className="daily-card"><div className="card-heading"><span>DAILY GOAL</span><span className="goal-badge">YOUR PACE</span></div><div className="daily-main"><div className="daily-icon"><Target size={22} /></div><div><h3>Make today count</h3><p>Complete a lesson today</p></div></div><div className="daily-progress"><span>{state.lastLesson === dayString() ? '1' : '0'} / 1 lesson</span><strong>{state.lastLesson === dayString() ? '100' : '0'}%</strong></div><Progress value={state.lastLesson === dayString() ? 100 : 0} color="green" /></section>
        <section className="recommend-card"><div className="card-heading"><span>RECOMMENDED FOR YOU</span><Sparkles size={16} /></div><div className="recommend-art"><div className="recommend-network"><span /><span /><span /><span /><Network size={30} /></div><span className="rec-pill">YOUR NEXT STEP</span></div><h3>{current.lesson}</h3><p>{current.summary}</p><button onClick={() => navigate(`/lesson/${currentIndex}`)}>Start lesson <ArrowRight size={15} /></button></section>
      </div>
    </div>
  </div>
}

function LearningPath({ state }: { state: StudyState }) {
  return <div className="page subpage"><div className="eyebrow">YOUR JOURNEY</div><h1>Learning path</h1><p className="page-description">Build your networking knowledge, one step at a time. These introductory lessons are not a complete exam-preparation course.</p><div className="path-list">{curriculum.map((topic, i) => { const unlocked = curriculum.slice(0, i).every((_, index) => state.completed.includes(index)); return <div className={`path-item ${!unlocked ? 'locked' : ''}`} key={topic.title}><div className="path-number">{state.completed.includes(i) ? <Check size={19} /> : !unlocked ? <LockKeyhole size={17} /> : String(i + 1).padStart(2, '0')}</div><div><span>SECTION {String(i + 1).padStart(2, '0')}</span><h3>{topic.title}</h3><p>{topic.lesson} · {topic.questions.length} questions</p></div>{unlocked ? <NavLink className="small-button" to={`/lesson/${i}`}>{state.completed.includes(i) ? 'Practice' : 'Start'} <ArrowRight size={15} /></NavLink> : <span className="locked-label">LOCKED</span>}</div> })}</div></div>
}

function LessonRoute({ state, setState }: { state: StudyState; setState: React.Dispatch<React.SetStateAction<StudyState>> }) {
  const { topic } = useParams()
  const index = topic === undefined ? 0 : Number(topic)
  if (!Number.isInteger(index) || index < 0 || index >= curriculum.length || !curriculum.slice(0, index).every((_, i) => state.completed.includes(i))) {
    return <div className="page study-page"><h1>Lesson unavailable</h1><p className="page-description">Complete earlier sections to unlock this lesson.</p><NavLink className="primary-button" to="/path">View learning path <ArrowRight size={16} /></NavLink></div>
  }
  return <Lesson key={index} topicIndex={index} setState={setState} />
}

function Lesson({ topicIndex, setState }: { topicIndex: number; setState: React.Dispatch<React.SetStateAction<StudyState>> }) {
  const topic = curriculum[topicIndex]
  const questions = topic.questions
  const navigate = useNavigate(); const [index, setIndex] = useState(0); const [selected, setSelected] = useState<number | null>(null); const [checked, setChecked] = useState(false); const [correct, setCorrect] = useState(0); const [finished, setFinished] = useState(false); const [started] = useState(Date.now)
  const [reading, setReading] = useState(true)
  const q = questions[index]
  function next() {
    const score = correct + (selected === q.answer ? 1 : 0)
    if (index + 1 === questions.length) {
      const earned = score * 10 + (score === questions.length ? 50 : 0)
      setState(s => ({ ...recordStudy(s, earned, Math.max(1, Math.round((Date.now() - started) / 1000))), lastLesson: dayString(), completed: s.completed.includes(topicIndex) ? s.completed : [...s.completed, topicIndex] }))
      setCorrect(score); setFinished(true)
    } else { setCorrect(score); setIndex(index + 1); setSelected(null); setChecked(false) }
  }
  if (finished) return <div className="page study-page"><div className="finish-icon"><Trophy size={34} /></div><div className="eyebrow">LESSON COMPLETE</div><h1>Nice work, explorer!</h1><p className="page-description">You got {correct} of {questions.length} correct and earned <strong>{correct * 10 + (correct === questions.length ? 50 : 0)} XP</strong>{correct === questions.length ? ', including your perfect lesson bonus!' : '.'}</p><button className="primary-button" onClick={() => navigate('/')}>Back to dashboard <ArrowRight size={16} /></button></div>
  if (reading) return <div className="page study-page"><div className="study-heading"><NavLink to="/path">← Exit lesson</NavLink><span>{topic.title.toUpperCase()}</span></div><div className="question-card"><div className="eyebrow">LEARN · {topic.title.toUpperCase()}</div><h1>{topic.lesson}</h1><p className="page-description">{topic.summary}</p><div className="lesson-concepts">{topic.concepts.map(concept => <p key={concept}>{concept}</p>)}</div><p className="page-description">Further study: <a className="resource-link" href="https://www.youtube.com/@JeremysITLab/playlists" target="_blank" rel="noreferrer">Jeremy’s IT Lab videos ↗</a> · <a className="resource-link" href="https://learningnetwork.cisco.com/s/ccna-exam-topics" target="_blank" rel="noreferrer">Cisco exam topics ↗</a></p><button className="primary-button question-action" onClick={() => setReading(false)}>Start quiz <ArrowRight size={16} /></button></div></div>
  return <div className="page study-page"><div className="study-heading"><NavLink to="/path">← Exit lesson</NavLink><span>{topic.lesson.toUpperCase()}</span><span>{index + 1} / {questions.length}</span></div><Progress value={(index + 1) / questions.length * 100} /><div className="question-card"><div className="eyebrow">QUESTION {String(index + 1).padStart(2, '0')} · MULTIPLE CHOICE</div><h1>{q.question}</h1><p className="page-description">Choose the best answer.</p><div className="options">{q.options.map((option, i) => <button key={option} disabled={checked} className={`${selected === i ? 'selected' : ''} ${checked && i === q.answer ? 'correct' : ''} ${checked && selected === i && i !== q.answer ? 'incorrect' : ''}`} onClick={() => setSelected(i)}><span>{String.fromCharCode(65 + i)}</span>{option}</button>)}</div>{checked && <div className="explanation" role="status"><strong>{selected === q.answer ? 'That’s right!' : 'Not quite — keep learning.'}</strong><p>{q.explanation}</p><p><b>Best practice:</b> {q.practice}</p></div>}<button className="primary-button question-action" disabled={selected === null} onClick={() => checked ? next() : setChecked(true)}>{checked ? index === questions.length - 1 ? 'Finish lesson' : 'Next question' : 'Check answer'} <ArrowRight size={16} /></button></div></div>
}

function makeSubnet() {
  const prefix = 24 + Math.floor(Math.random() * 6), block = 2 ** (32 - prefix), octet = Math.floor(Math.random() * 256), network = Math.floor(octet / block) * block
  const kinds = ['Network address', 'Broadcast address', 'First host', 'Last host', 'Usable hosts']
  const kind = Math.floor(Math.random() * kinds.length)
  const base = `192.168.10.`
  const answers = [base + network, base + (network + block - 1), base + (network + 1), base + (network + block - 2), String(block - 2)]
  return { prompt: `${base}${octet}/${prefix}`, kind: kinds[kind], answer: answers[kind], detail: `A /${prefix} has a block size of ${block}, so this subnet ranges from ${base}${network} to ${base}${network + block - 1}.` }
}
function Arena({ state, setState }: { state: StudyState; setState: React.Dispatch<React.SetStateAction<StudyState>> }) {
  const [q, setQ] = useState(makeSubnet); const [answer, setAnswer] = useState(''); const [checked, setChecked] = useState(false); const [started, setStarted] = useState(Date.now); const [elapsed, setElapsed] = useState(0)
  const isCorrect = answer.trim() === q.answer
  function check() { const seconds = Math.max(1, Math.round((Date.now() - started) / 1000)); setElapsed(seconds); setChecked(true); setState(s => ({ ...recordStudy(s, isCorrect ? 10 : 0, seconds), arenaTotal: s.arenaTotal + 1, arenaCorrect: s.arenaCorrect + (isCorrect ? 1 : 0), bestTime: isCorrect && (s.bestTime === null || seconds < s.bestTime) ? seconds : s.bestTime })) }
  function next() { setQ(makeSubnet()); setAnswer(''); setChecked(false); setStarted(Date.now()) }
  return <div className="page subpage"><div className="eyebrow">PRACTICE MAKES PROGRESS</div><h1>Subnetting arena <span className="heading-spark">✦</span></h1><p className="page-description">Sharpen your subnetting skills, one challenge at a time.</p><div className="arena-stats"><div><span>ACCURACY</span><strong>{state.arenaTotal ? Math.round(state.arenaCorrect / state.arenaTotal * 100) : 0}%</strong></div><div><span>QUESTIONS</span><strong>{state.arenaTotal}</strong></div><div><span>BEST TIME</span><strong>{state.bestTime === null ? '—' : `${state.bestTime}s`}</strong></div></div><div className="question-card arena-card"><div className="eyebrow">YOUR CHALLENGE</div><h2>{q.kind}</h2><p>Find the {q.kind.toLowerCase()} for:</p><div className="subnet-address">{q.prompt}</div><form onSubmit={e => { e.preventDefault(); if (!checked && answer.trim()) check() }}><label htmlFor="subnet-answer">Your answer</label><input id="subnet-answer" value={answer} disabled={checked} onChange={e => setAnswer(e.target.value)} placeholder={q.kind === 'Usable hosts' ? 'e.g. 62' : 'e.g. 192.168.10.0'} />{checked && <div className="explanation" role="status"><strong>{isCorrect ? 'Correct!' : `The answer is ${q.answer}.`}</strong><p>{q.detail} You took {elapsed} seconds.</p></div>}{checked ? <button className="primary-button" type="button" onClick={next}>Next challenge <ArrowRight size={16} /></button> : <button className="primary-button" disabled={!answer.trim()}>Check answer <ArrowRight size={16} /></button>}</form></div></div>
}

function Flashcards({ state, setState }: { state: StudyState; setState: React.Dispatch<React.SetStateAction<StudyState>> }) {
  const [index, setIndex] = useState(0); const [flipped, setFlipped] = useState(false)
  function toggle(field: 'favorites' | 'difficult') { setState(s => ({ ...s, [field]: s[field].includes(index) ? s[field].filter(n => n !== index) : [...s[field], index] })) }
  return <div className="page subpage"><div className="eyebrow">LITTLE CARDS, BIG KNOWLEDGE</div><h1>Flashcards</h1><p className="page-description">A quick way to make the fundamentals stick.</p><div className="flashcard" onClick={() => setFlipped(!flipped)} role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFlipped(!flipped) } }}><span>{flipped ? 'ANSWER' : 'QUESTION'} · {index + 1} / {cards.length}</span><h2>{cards[index][flipped ? 1 : 0]}</h2><p><ArrowDownUp size={15} /> Click to flip</p></div><div className="flash-controls"><button onClick={() => toggle('favorites')}>{state.favorites.includes(index) ? '★ Favorited' : '☆ Favorite'}</button><button onClick={() => toggle('difficult')}>{state.difficult.includes(index) ? '✓ Marked difficult' : 'Mark difficult'}</button><button onClick={() => { setIndex((index + 1) % cards.length); setFlipped(false) }}>Next card <ArrowRight size={15} /></button></div></div>
}
function Exam() { return <div className="page subpage"><div className="eyebrow">PUT YOUR KNOWLEDGE TO THE TEST</div><h1>Mock exams</h1><p className="page-description">Your exam-day practice space.</p><div className="empty-card"><ShieldCheck size={34} /><h2>More questions are on the way</h2><p>A 60-question mock exam needs a reviewed question bank. In the meantime, build your foundation with the networking basics lesson.</p><NavLink className="primary-button" to="/lesson">Start a lesson <ArrowRight size={16} /></NavLink></div></div> }
function Analytics({ state }: { state: StudyState }) {
  const completedCount = curriculum.filter((_, i) => state.completed.includes(i)).length
  const mastery = Math.round(completedCount / topics.length * 100)
  return <div className="page subpage"><div className="eyebrow">EVERY STEP COUNTS</div><h1>Your analytics</h1><p className="page-description">A little progress adds up to a lot.</p><div className="arena-stats"><div><span>TOTAL XP</span><strong>{state.xp}</strong></div><div><span>STREAK</span><strong>{currentStreak(state)} days</strong></div><div><span>LESSONS COMPLETE</span><strong>{completedCount}</strong></div></div><div className="analytics-panel"><div className="card-heading"><span>TOPIC PROGRESS</span><Target size={17} /></div><p>Introductory lesson completion, not a mastery or exam-readiness assessment.</p>{topics.map((topic, i) => <div className="mastery-row" key={topic}><span>{topic}</span><Progress value={state.completed.includes(i) ? 100 : 0} /><small>{state.completed.includes(i) ? 'Practiced' : 'Not started'}</small></div>)}<p>Overall path completion: {mastery}%</p></div></div>
}
function Account({ email }: { email: string | null }) {
  const [address, setAddress] = useState(''); const [password, setPassword] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false)
  async function auth(mode: 'login' | 'signup' | 'logout') {
    if (!supabase) return
    setBusy(true); setMessage('')
    let error
    if (mode === 'login') ({ error } = await supabase.auth.signInWithPassword({ email: address, password }))
    else if (mode === 'signup') { const result = await supabase.auth.signUp({ email: address, password }); error = result.error; if (!error) setMessage('Check your email to confirm your account, if confirmation is enabled.') }
    else ({ error } = await supabase.auth.signOut())
    if (error) setMessage(error.message)
    setBusy(false)
  }
  return <div className="page subpage"><div className="eyebrow">MAKE IT YOURS</div><h1>Account & settings</h1><p className="page-description">Keep your progress close, wherever you study.</p><div className="account-card">{!supabase ? <><CircleHelp size={28} /><h2>Local progress is on</h2><p>To enable accounts and cross-device sync, configure your Supabase project using the setup instructions in the README.</p></> : email ? <><h2>You’re signed in</h2><p>{email}</p><button className="secondary-button" disabled={busy} onClick={() => void auth('logout')}>Sign out</button></> : <><h2>Welcome to Netquest</h2><p>Sign in or create an account to sync your progress.</p><label htmlFor="email">Email</label><input id="email" type="email" value={address} onChange={e => setAddress(e.target.value)} /><label htmlFor="password">Password</label><input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} /><div className="account-actions"><button className="primary-button" disabled={busy || !address || !password} onClick={() => void auth('login')}>Sign in</button><button className="secondary-button" disabled={busy || !address || !password} onClick={() => void auth('signup')}>Sign up</button></div></>}{message && <p role="status">{message}</p>}</div></div>
}
export default App
