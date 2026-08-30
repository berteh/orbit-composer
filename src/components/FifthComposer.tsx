import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  ChevronDown,
  CircleStop,
  Copy,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react'

const fifths = [
  { major: 'C', minor: 'Am', color: '#e7a357' },
  { major: 'G', minor: 'Em', color: '#d58d58' },
  { major: 'D', minor: 'Bm', color: '#bd7659' },
  { major: 'A', minor: 'F♯m', color: '#a96858' },
  { major: 'E', minor: 'C♯m', color: '#8d5f58' },
  { major: 'B', minor: 'G♯m', color: '#70605f' },
  { major: 'F♯', minor: 'D♯m', color: '#58636b' },
  { major: 'D♭', minor: 'B♭m', color: '#526f75' },
  { major: 'A♭', minor: 'Fm', color: '#5a8078' },
  { major: 'E♭', minor: 'Cm', color: '#718f72' },
  { major: 'B♭', minor: 'Gm', color: '#94a26b' },
  { major: 'F', minor: 'Dm', color: '#b9ac62' },
]

const keyChords: Record<string, string[]> = {
  C: ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'B°'],
  G: ['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F♯°'],
  D: ['D', 'Em', 'F♯m', 'G', 'A', 'Bm', 'C♯°'],
  A: ['A', 'Bm', 'C♯m', 'D', 'E', 'F♯m', 'G♯°'],
  E: ['E', 'F♯m', 'G♯m', 'A', 'B', 'C♯m', 'D♯°'],
  B: ['B', 'C♯m', 'D♯m', 'E', 'F♯', 'G♯m', 'A♯°'],
  'F♯': ['F♯', 'G♯m', 'A♯m', 'B', 'C♯', 'D♯m', 'E♯°'],
  'D♭': ['D♭', 'E♭m', 'Fm', 'G♭', 'A♭', 'B♭m', 'C°'],
  'A♭': ['A♭', 'B♭m', 'Cm', 'D♭', 'E♭', 'Fm', 'G°'],
  'E♭': ['E♭', 'Fm', 'Gm', 'A♭', 'B♭', 'Cm', 'D°'],
  'B♭': ['B♭', 'Cm', 'Dm', 'E♭', 'F', 'Gm', 'A°'],
  F: ['F', 'Gm', 'Am', 'B♭', 'C', 'Dm', 'E°'],
}

const minorKeyChords: Record<string, string[]> = {
  Am: ['Am', 'B°', 'C', 'Dm', 'E', 'F', 'G♯°'],
  Em: ['Em', 'F♯°', 'G', 'Am', 'B', 'C', 'D♯°'],
  Bm: ['Bm', 'C♯°', 'D', 'Em', 'F♯', 'G', 'A♯°'],
  'F♯m': ['F♯m', 'G♯°', 'A', 'Bm', 'C♯', 'D', 'E♯°'],
  'C♯m': ['C♯m', 'D♯°', 'E', 'F♯m', 'G♯', 'A', 'B♯°'],
  'G♯m': ['G♯m', 'A♯°', 'B', 'C♯m', 'D♯', 'E', 'G°'],
  'D♯m': ['D♯m', 'E♯°', 'F♯', 'G♯m', 'A♯', 'B', 'D°'],
  'B♭m': ['B♭m', 'C°', 'D♭', 'E♭m', 'F', 'G♭', 'A°'],
  Fm: ['Fm', 'G°', 'A♭', 'B♭m', 'C', 'D♭', 'E°'],
  Cm: ['Cm', 'D°', 'E♭', 'Fm', 'G', 'A♭', 'B°'],
  Gm: ['Gm', 'A°', 'B♭', 'Cm', 'D', 'E♭', 'F♯°'],
  Dm: ['Dm', 'E°', 'F', 'Gm', 'A', 'B♭', 'C♯°'],
}

const romanNumerals = {
  major: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
  minor: ['i', 'ii°', 'III', 'iv', 'V', 'VI', 'vii°'],
}
const paletteOrder = [0, 5, 3, 1, 6, 4, 2]
const followerDegrees: Record<number, number[]> = {
  0: [5, 3],
  5: [3, 1],
  3: [1, 4],
  1: [6, 4],
  6: [0],
  4: [0, 5],
  2: [5],
}
const presets = [
  { name: 'Open road', degrees: [0, 4, 5, 3] },
  { name: 'Slow bloom', degrees: [5, 3, 0, 4] },
  { name: 'After hours', degrees: [1, 4, 0, 5] },
]

const pitchClasses: Record<string, number> = {
  C: 0,
  'C♯': 1,
  'D♭': 1,
  D: 2,
  'D♯': 3,
  'E♭': 3,
  E: 4,
  'E♯': 5,
  F: 5,
  'F♯': 6,
  'G♭': 6,
  G: 7,
  'G♯': 8,
  'A♭': 8,
  A: 9,
  'A♯': 10,
  'B♭': 10,
  'B♯': 0,
  B: 11,
}

type KeyMode = 'major' | 'minor'

function chordRoot(chord: string) {
  return chord.replace(/[m°]/g, '')
}

function chordIntervals(chord: string) {
  if (chord.includes('°')) return [0, 3, 6]
  if (chord.endsWith('m')) return [0, 3, 7]
  return [0, 4, 7]
}

function playChord(chord: string, duration = 0.72) {
  if (typeof window === 'undefined') return
  const AudioContextClass = window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!AudioContextClass) return
  const context = new AudioContextClass()
  const root = pitchClasses[chordRoot(chord)] ?? 0
  const master = context.createGain()
  master.gain.setValueAtTime(0.0001, context.currentTime)
  master.gain.exponentialRampToValueAtTime(0.14, context.currentTime + 0.035)
  master.gain.exponentialRampToValueAtTime(
    0.0001,
    context.currentTime + duration,
  )
  master.connect(context.destination)

  chordIntervals(chord).forEach((interval, index) => {
    const oscillator = context.createOscillator()
    const tone = context.createBiquadFilter()
    oscillator.type = index === 0 ? 'triangle' : 'sine'
    oscillator.frequency.value =
      220 * Math.pow(2, (root + interval - 9) / 12)
    tone.type = 'lowpass'
    tone.frequency.value = 1200
    oscillator.connect(tone)
    tone.connect(master)
    oscillator.start(context.currentTime + index * 0.012)
    oscillator.stop(context.currentTime + duration + 0.05)
  })

  window.setTimeout(() => void context.close(), (duration + 0.2) * 1000)
}

function WheelNode({
  label,
  index,
  ring,
  active,
  related,
  color,
  onClick,
}: {
  label: string
  index: number
  ring: 'outer' | 'inner'
  active: boolean
  related: boolean
  color: string
  onClick: () => void
}) {
  const angle = index * 30 - 90
  const radius = ring === 'outer' ? 43 : 29
  const x = 50 + radius * Math.cos((angle * Math.PI) / 180)
  const y = 50 + radius * Math.sin((angle * Math.PI) / 180)

  return (
    <button
      type="button"
      className={`wheel-node wheel-node--${ring} ${active ? 'is-active' : ''} ${related ? 'is-related' : ''}`}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        '--node-color': color,
      } as React.CSSProperties}
      onClick={onClick}
      aria-label={`Select ${label}`}
    >
      {label}
    </button>
  )
}

export default function FifthComposer() {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [selectedMode, setSelectedMode] = useState<KeyMode>('major')
  const [progression, setProgression] = useState(['C', 'G', 'Am', 'F'])
  const [tempo, setTempo] = useState(92)
  const [playingIndex, setPlayingIndex] = useState<number | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [copied, setCopied] = useState(false)
  const timers = useRef<number[]>([])

  const selected = fifths[selectedIndex]
  const tonic = selectedMode === 'major' ? selected.major : selected.minor
  const tonicName = tonic.replace(/m$/, '')
  const relativeKey = selectedMode === 'major' ? selected.minor : selected.major
  const chords = selectedMode === 'major'
    ? keyChords[selected.major]
    : minorKeyChords[selected.minor]
  const degrees = romanNumerals[selectedMode]
  const relatedIndexes = useMemo(
    () => [
      (selectedIndex + fifths.length - 1) % fifths.length,
      selectedIndex,
      (selectedIndex + 1) % fifths.length,
    ],
    [selectedIndex],
  )

  const stopPlayback = () => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
    setIsPlaying(false)
    setPlayingIndex(null)
  }

  useEffect(() => stopPlayback, [])

  const selectKey = (index: number, mode: KeyMode) => {
    stopPlayback()
    setSelectedIndex(index)
    setSelectedMode(mode)
    const nextChords = mode === 'major'
      ? keyChords[fifths[index].major]
      : minorKeyChords[fifths[index].minor]
    setProgression([nextChords[0], nextChords[4], nextChords[5], nextChords[3]])
  }

  const degreeForChord = (chord: string) => {
    const degreeIndex = chords.indexOf(chord)
    return degreeIndex >= 0 ? degrees[degreeIndex] : '—'
  }

  const addChord = (chord: string) => {
    playChord(chord)
    setProgression((current) =>
      current.length < 8 ? [...current, chord] : current,
    )
  }

  const playProgression = () => {
    if (isPlaying) {
      stopPlayback()
      return
    }
    if (!progression.length) return
    setIsPlaying(true)
    const beatLength = 60000 / tempo
    progression.forEach((chord, index) => {
      const timer = window.setTimeout(() => {
        setPlayingIndex(index)
        playChord(chord, Math.max(0.5, (beatLength * 1.7) / 1000))
        if (index === progression.length - 1) {
          const ending = window.setTimeout(() => {
            setIsPlaying(false)
            setPlayingIndex(null)
          }, beatLength * 1.8)
          timers.current.push(ending)
        }
      }, index * beatLength * 2)
      timers.current.push(timer)
    })
  }

  const copyProgression = async () => {
    await navigator.clipboard.writeText(
      `${tonicName} ${selectedMode} · ${progression.map((chord) => `${degreeForChord(chord)} ${chord}`).join(' — ')} · ${tempo} BPM`,
    )
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <main className="composer-shell">
      <header className="topbar">
        <a href="#studio" className="brand" aria-label="Orbit home">
          <span className="brand-mark" aria-hidden="true">
            <i />
            <i />
          </span>
          <span>ORBIT</span>
          <small>harmonic sketchbook</small>
        </a>
        <div className="topbar-note">A small room for big progressions</div>
        <button type="button" className="project-button">
          Untitled sketch <ChevronDown size={15} />
        </button>
      </header>

      <section id="studio" className="studio-grid">
        <aside className="intro-panel">
          <div>
            <p className="eyebrow">COMPOSE BY GRAVITY</p>
            <h1>Find the chord that wants to come next.</h1>
            <p className="lede">
              The circle keeps close harmonies close. Pick a key, listen around
              its neighborhood, then collect what catches your ear.
            </p>
          </div>

          <div className="key-card">
            <span className="card-label">CURRENT ORBIT</span>
            <div className="key-readout">
              <strong>{tonicName}</strong>
              <span>
                {selectedMode}
                <small>relative {relativeKey}</small>
              </span>
            </div>
            <div className="signature-row">
              <span>KEY SIGNATURE</span>
              <b>{selectedIndex > 6 ? 12 - selectedIndex : selectedIndex} {selectedIndex === 0 ? 'naturals' : selectedIndex > 6 ? 'flats' : 'sharps'}</b>
            </div>
          </div>

          <div className="mini-guide">
            <span>01</span>
            <p><b>Choose a tonic</b> from either orbit.</p>
            <span>02</span>
            <p><b>Tap chords</b> to hear and add them.</p>
            <span>03</span>
            <p><b>Press play</b> to test the movement.</p>
          </div>
        </aside>

        <section className="wheel-panel" aria-label="Circle of fifths">
          <div className="orbit-caption orbit-caption--left">FLAT KEYS</div>
          <div className="orbit-caption orbit-caption--right">SHARP KEYS</div>
          <div className="wheel-wrap">
            <div className="orbit-line orbit-line--outer" />
            <div className="orbit-line orbit-line--inner" />
            {fifths.map((key, index) => (
              <WheelNode
                key={key.major}
                label={key.major}
                index={index}
                ring="outer"
                active={index === selectedIndex && selectedMode === 'major'}
                related={relatedIndexes.includes(index)}
                color={key.color}
                onClick={() => selectKey(index, 'major')}
              />
            ))}
            {fifths.map((key, index) => (
              <WheelNode
                key={key.minor}
                label={key.minor}
                index={index}
                ring="inner"
                active={index === selectedIndex && selectedMode === 'minor'}
                related={selectedMode === 'minor' && relatedIndexes.includes(index)}
                color={key.color}
                onClick={() => selectKey(index, 'minor')}
              />
            ))}
            <div className="wheel-center">
              <span>TONIC</span>
              <strong>{tonicName}</strong>
              <em>{selectedMode}</em>
              <button type="button" onClick={() => playChord(chords[0])}>
                <Volume2 size={16} /> hear home
              </button>
            </div>
          </div>
          <p className="wheel-footnote">
            Pick either ring: major outside, relative minor inside.
          </p>
        </section>

        <aside className="palette-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">IN KEY</p>
              <h2>Chord palette</h2>
            </div>
            <Sparkles size={19} />
          </div>
          <p className="panel-copy">Follow the arrows for strong functional motion, or take the detour.</p>

          <div className="functional-path" aria-label="Typical functional harmony path">
            {[0, 5, 3, 1, 6, 4, 0].map((degree, index, path) => (
              <span key={`${degree}-${index}`}>
                {degrees[degree]}
                {index < path.length - 1 && <ArrowRight size={10} />}
              </span>
            ))}
          </div>

          <div className="chord-list">
            {paletteOrder.map((degreeIndex, orderIndex) => {
              const chord = chords[degreeIndex]
              const followers = followerDegrees[degreeIndex]
              return (
              <div className={`chord-row ${degreeIndex === 2 ? 'is-detour' : ''}`} key={`${tonic}-${chord}`}>
                <button type="button" className="chord-main" onClick={() => addChord(chord)}>
                  <span>{degrees[degreeIndex]}</span>
                  <strong>{chord}</strong>
                  <small>
                    {degreeIndex === 2 ? 'detour' : (
                      <>often <ArrowRight size={9} /> {followers.map((degree) => degrees[degree]).join(' / ')}</>
                    )}
                  </small>
                </button>
                <button
                  type="button"
                  className="chord-add"
                  onClick={() => setProgression((current) => current.length < 8 ? [...current, chord] : current)}
                  aria-label={`Add ${chord}`}
                >
                  <Plus size={16} />
                </button>
                {orderIndex < 5 && <span className="flow-arrow" aria-hidden="true">↓</span>}
              </div>
              )
            })}
          </div>
        </aside>
      </section>

      <section className="sequence-panel">
        <div className="sequence-header">
          <div>
            <p className="eyebrow">YOUR SEQUENCE</p>
            <h2>Progression strip</h2>
          </div>
          <div className="transport">
            <label>
              <span>{tempo} BPM</span>
              <input
                type="range"
                min="56"
                max="148"
                value={tempo}
                onChange={(event) => setTempo(Number(event.target.value))}
              />
            </label>
            <button type="button" className="icon-button" onClick={() => setProgression([])} aria-label="Clear progression">
              <Trash2 size={17} />
            </button>
            <button type="button" className="play-button" onClick={playProgression} disabled={!progression.length}>
              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
              {isPlaying ? 'Pause orbit' : 'Play orbit'}
            </button>
          </div>
        </div>

        <div className="progression-track">
          {progression.map((chord, index) => (
            <button
              type="button"
              className={`progression-chord ${playingIndex === index ? 'is-playing' : ''}`}
              key={`${chord}-${index}`}
              onClick={() => playChord(chord)}
            >
              <span className="progression-position">{String(index + 1).padStart(2, '0')}</span>
              <strong>{chord}</strong>
              <span className="progression-degree">{degreeForChord(chord)}</span>
              <i />
            </button>
          ))}
          {Array.from({ length: Math.max(0, 8 - progression.length) }).map((_, index) => (
            <div className="progression-empty" key={`empty-${index}`}>
              <Plus size={16} />
              <span>{progression.length ? 'add chord' : 'choose from palette'}</span>
            </div>
          ))}
        </div>

        <div className="sequence-footer">
          <div className="preset-list">
            <span>TRY A SHAPE</span>
            {presets.map((preset) => (
              <button
                type="button"
                key={preset.name}
                onClick={() => setProgression(preset.degrees.map((degree) => chords[degree]))}
              >
                {preset.name}
              </button>
            ))}
          </div>
          <div className="sequence-actions">
            <button type="button" onClick={() => setProgression([chords[0], chords[4], chords[5], chords[3]])}>
              <RotateCcw size={15} /> reset
            </button>
            <button type="button" onClick={copyProgression} disabled={!progression.length}>
              <Copy size={15} /> {copied ? 'copied' : 'copy chords'}
            </button>
          </div>
        </div>
      </section>

      <footer>
        <span>ORBIT / 2026</span>
        <p>Built for curious ears, unfinished songs, and one more chord.</p>
        <CircleStop size={16} />
      </footer>
    </main>
  )
}
