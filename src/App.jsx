import { useState, useEffect, useCallback } from 'react'

// ─── DATA ────────────────────────────────────────────────────────────────────

const WRESTLERS = [
  { id: 1,  name: 'Oba Femi',      brand: 'NXT',       color: '#FFD700', bg: '#1a1200', emoji: '👑', title: 'NXT Champion',     finisher: 'The Fall' },
  { id: 2,  name: 'Randy Orton',   brand: 'SmackDown', color: '#4169E1', bg: '#00082e', emoji: '🐍', title: 'The Viper',        finisher: 'RKO Outta Nowhere' },
  { id: 3,  name: 'Brock Lesnar',  brand: 'RAW',       color: '#DC143C', bg: '#1a0000', emoji: '⚡', title: 'The Beast',        finisher: 'F5' },
  { id: 4,  name: 'Roman Reigns',  brand: 'SmackDown', color: '#C0C0C0', bg: '#0d0d0d', emoji: '🔱', title: 'Tribal Chief',     finisher: 'Spear' },
  { id: 5,  name: 'Seth Rollins',  brand: 'RAW',       color: '#9400D3', bg: '#12001a', emoji: '🔥', title: 'The Visionary',    finisher: 'Stomp' },
  { id: 6,  name: 'CM Punk',       brand: 'RAW',       color: '#2ECC71', bg: '#001a09', emoji: '💀', title: 'Best in the World',finisher: 'GTS' },
  { id: 7,  name: 'Cody Rhodes',   brand: 'RAW',       color: '#FF4500', bg: '#1a0a00', emoji: '🌟', title: 'American Nightmare',finisher: 'Cross Rhodes' },
  { id: 8,  name: 'Gunther',       brand: 'SmackDown', color: '#B8860B', bg: '#0d0b00', emoji: '🦁', title: 'Ring General',     finisher: 'Powerbomb' },
  { id: 9,  name: 'Rhea Ripley',   brand: 'RAW',       color: '#FF1493', bg: '#1a0010', emoji: '⚔️', title: 'Mami',             finisher: 'Riptide' },
  { id: 10, name: 'Sami Zayn',     brand: 'SmackDown', color: '#FF8C00', bg: '#1a0700', emoji: '🎯', title: 'Honorary Uce',     finisher: 'Helluva Kick' },
  { id: 11, name: 'Kevin Owens',   brand: 'RAW',       color: '#00BFFF', bg: '#00101a', emoji: '💣', title: 'KO',               finisher: 'Stunner' },
  { id: 12, name: 'Becky Lynch',   brand: 'RAW',       color: '#FF6347', bg: '#1a0900', emoji: '⚡', title: 'The Man',          finisher: 'Dis-Arm-Her' },
]

const SCENE_TYPES = [
  { id: 'attack',   label: 'ATTACK',    icon: '⚡', color: '#DC143C', needsTarget: true,
    templates: [
      '{A} charges down the ramp and blindsides {B} from behind!',
      '{A} appears out of nowhere and lays out {B} with a vicious assault!',
      '{A} attacks {B} with a steel chair — the crowd is stunned!',
    ]
  },
  { id: 'promo',    label: 'PROMO',     icon: '🎤', color: '#4169E1', needsTarget: true,
    templates: [
      '{A} grabs the mic and issues a brutal challenge to {B}.',
      '{A} calls out {B}: "I\'m coming for everything you have!"',
      '{A} stands center ring and promises to destroy {B} at the next pay-per-view.',
    ]
  },
  { id: 'match',    label: 'MATCH',     icon: '🥊', color: '#228B22', needsTarget: true,
    templates: [
      '{A} vs {B} — a hard-fought battle that has the crowd on their feet!',
      'An epic clash: {A} and {B} go hold-for-hold for over 30 minutes.',
      '{A} and {B} tear the house down in a match nobody will forget!',
    ]
  },
  { id: 'titlewin', label: 'TITLE WIN', icon: '🏆', color: '#FFD700', needsTarget: true,
    templates: [
      '{A} pins {B} — 1... 2... 3! NEW CHAMPION!',
      '{A} makes {B} tap out and captures the gold!',
      '{A} hits the finisher, covers {B}, and wins the championship!',
    ]
  },
  { id: 'betrayal', label: 'BETRAYAL',  icon: '🔄', color: '#8B0000', needsTarget: true,
    templates: [
      'SHOCKING BETRAYAL — {A} turns on {B} with a chair shot to the back!',
      '{A} shakes hands with {B}... then hits them with a low blow! HEEL TURN!',
      '{A} rips off the alliance shirt and destroys {B} in the middle of the ring!',
    ]
  },
  { id: 'entrance', label: 'ENTRANCE',  icon: '🎆', color: '#9400D3', needsTarget: false,
    templates: [
      'The lights cut. Pyro explodes. {A} walks through the curtain to a MASSIVE pop!',
      '{A}\'s music hits and the crowd erupts — this superstar means business tonight!',
      '{A} struts to the ring, soaking in every bit of the crowd\'s energy.',
    ]
  },
  { id: 'alliance', label: 'ALLIANCE',  icon: '🤝', color: '#2ECC71', needsTarget: true,
    templates: [
      '{A} extends a hand to {B} — a shock alliance is formed!',
      '{A} makes the save for {B} — could a team-up be forming?',
      '{A} and {B} raise each other\'s hands — a new force in WWE!',
    ]
  },
]

// ─── STYLES ──────────────────────────────────────────────────────────────────

const globalStyles = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: #0a0a0a;
    color: #fff;
    font-family: 'Roboto', sans-serif;
    min-height: 100vh;
    overflow-x: hidden;
  }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #111; }
  ::-webkit-scrollbar-thumb { background: #444; border-radius: 3px; }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeInFast {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes slideInLeft {
    from { opacity: 0; transform: translateX(-80px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  @keyframes slideInRight {
    from { opacity: 0; transform: translateX(80px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  @keyframes slideInUp {
    from { opacity: 0; transform: translateY(60px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50%       { transform: scale(1.04); }
  }
  @keyframes glow {
    0%, 100% { text-shadow: 0 0 20px currentColor; }
    50%       { text-shadow: 0 0 40px currentColor, 0 0 80px currentColor; }
  }
  @keyframes flashRed {
    0%   { background: #0a0a0a; }
    10%  { background: #3a0000; }
    20%  { background: #0a0a0a; }
    30%  { background: #3a0000; }
    40%  { background: #0a0a0a; }
    100% { background: #0a0a0a; }
  }
  @keyframes sceneReveal {
    from { opacity: 0; transform: scale(0.95); }
    to   { opacity: 1; transform: scale(1); }
  }
  @keyframes titleDrop {
    from { opacity: 0; transform: translateY(-40px) scaleX(1.2); letter-spacing: 0.3em; }
    to   { opacity: 1; transform: translateY(0) scaleX(1); letter-spacing: 0.05em; }
  }
  @keyframes shimmer {
    0%   { background-position: -200% center; }
    100% { background-position: 200% center; }
  }
`

// ─── SMALL COMPONENTS ────────────────────────────────────────────────────────

function WrestlerBadge({ wrestler, size = 'sm' }) {
  const big = size === 'lg'
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: big ? 8 : 5,
      background: wrestler.bg, border: `2px solid ${wrestler.color}`,
      borderRadius: 6, padding: big ? '8px 14px' : '4px 10px',
      fontSize: big ? 16 : 13, fontFamily: 'Oswald, sans-serif',
      fontWeight: 700, color: wrestler.color, letterSpacing: '0.05em',
      whiteSpace: 'nowrap',
    }}>
      <span style={{ fontSize: big ? 20 : 15 }}>{wrestler.emoji}</span>
      {wrestler.name.toUpperCase()}
    </span>
  )
}

function BrandBadge({ brand }) {
  const colors = { RAW: '#DC143C', SmackDown: '#0066FF', NXT: '#7B2FBE' }
  return (
    <span style={{
      background: colors[brand] || '#444',
      color: '#fff', fontSize: 10, fontWeight: 700,
      fontFamily: 'Oswald, sans-serif', letterSpacing: '0.1em',
      padding: '2px 7px', borderRadius: 3,
    }}>
      {brand.toUpperCase()}
    </span>
  )
}

function Button({ children, onClick, variant = 'primary', disabled, style: extraStyle }) {
  const base = {
    fontFamily: 'Oswald, sans-serif', fontWeight: 700, letterSpacing: '0.08em',
    border: 'none', borderRadius: 6, cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all 0.15s', padding: '12px 28px', fontSize: 16,
    opacity: disabled ? 0.45 : 1,
    ...extraStyle,
  }
  const variants = {
    primary:   { background: '#DC143C', color: '#fff' },
    secondary: { background: '#222', color: '#ccc', border: '1px solid #444' },
    gold:      { background: 'linear-gradient(135deg, #FFD700, #FFA500)', color: '#000' },
    ghost:     { background: 'transparent', color: '#aaa', border: '1px solid #333' },
  }
  return (
    <button onClick={disabled ? undefined : onClick} style={{ ...base, ...variants[variant] }}>
      {children}
    </button>
  )
}

// ─── SCREEN: HOME ─────────────────────────────────────────────────────────────

function HomeScreen({ onStart }) {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at center, #1a0005 0%, #0a0a0a 70%)',
      padding: 24,
    }}>
      <div style={{
        fontSize: 13, fontFamily: 'Oswald, sans-serif', letterSpacing: '0.4em',
        color: '#DC143C', marginBottom: 16, animation: 'fadeIn 0.8s ease both',
      }}>
        BRENDAN PRESENTS
      </div>

      <div style={{
        fontFamily: 'Bebas Neue, sans-serif', fontSize: 'clamp(52px, 10vw, 96px)',
        lineHeight: 1, textAlign: 'center',
        background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 40%, #DC143C 100%)',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        animation: 'titleDrop 1s ease 0.2s both',
        textShadow: 'none',
      }}>
        WWE STORYLINE<br />CREATOR
      </div>

      <div style={{
        width: 120, height: 3,
        background: 'linear-gradient(90deg, transparent, #DC143C, transparent)',
        margin: '24px auto', animation: 'fadeIn 1s ease 0.8s both',
      }} />

      <p style={{
        color: '#aaa', fontSize: 16, textAlign: 'center', maxWidth: 420,
        lineHeight: 1.6, animation: 'fadeIn 1s ease 1s both', marginBottom: 40,
      }}>
        Pick your wrestlers. Build the ultimate storyline. Then sit back and watch it play out like a real WWE show.
      </p>

      <div style={{ animation: 'fadeIn 1s ease 1.2s both' }}>
        <Button onClick={onStart} variant="gold" style={{ fontSize: 20, padding: '16px 48px' }}>
          🎬 CREATE YOUR SHOW
        </Button>
      </div>

      <div style={{
        marginTop: 60, display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center',
        animation: 'fadeIn 1s ease 1.5s both',
      }}>
        {WRESTLERS.slice(0, 6).map(w => (
          <div key={w.id} style={{
            background: w.bg, border: `1px solid ${w.color}33`,
            borderRadius: 8, padding: '8px 14px', textAlign: 'center',
            color: w.color, fontFamily: 'Oswald, sans-serif', fontSize: 13,
            letterSpacing: '0.05em',
          }}>
            <div style={{ fontSize: 24 }}>{w.emoji}</div>
            {w.name.toUpperCase()}
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── SCREEN: PICK WRESTLERS ───────────────────────────────────────────────────

function PickWrestlersScreen({ selected, onToggle, onNext, onBack }) {
  const max = 6, min = 2
  const count = selected.length
  return (
    <div style={{ minHeight: '100vh', padding: '0 0 120px' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(180deg, #1a0005 0%, #0a0a0a 100%)',
        padding: '28px 24px 20px', borderBottom: '2px solid #DC143C33',
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ fontSize: 11, color: '#DC143C', fontFamily: 'Oswald', letterSpacing: '0.3em', marginBottom: 6 }}>
            STEP 1 OF 2
          </div>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: 36, color: '#fff', letterSpacing: '0.05em' }}>
            PICK YOUR WRESTLERS
          </div>
          <div style={{ color: '#888', fontSize: 14, marginTop: 4 }}>
            Choose 2–6 superstars for your storyline. Selected: <span style={{ color: '#FFD700', fontWeight: 700 }}>{count}/{max}</span>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '28px 16px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
          gap: 16,
        }}>
          {WRESTLERS.map(w => {
            const isSelected = selected.includes(w.id)
            const isDisabled = !isSelected && count >= max
            return (
              <div
                key={w.id}
                onClick={() => !isDisabled && onToggle(w.id)}
                style={{
                  background: isSelected ? w.bg : '#111',
                  border: `2px solid ${isSelected ? w.color : '#2a2a2a'}`,
                  borderRadius: 12, padding: '18px 12px', textAlign: 'center',
                  cursor: isDisabled ? 'not-allowed' : 'pointer',
                  opacity: isDisabled ? 0.4 : 1,
                  transition: 'all 0.2s',
                  transform: isSelected ? 'scale(1.04)' : 'scale(1)',
                  animation: 'fadeIn 0.4s ease both',
                  position: 'relative',
                }}
              >
                {isSelected && (
                  <div style={{
                    position: 'absolute', top: 8, right: 8,
                    background: w.color, color: '#000',
                    borderRadius: '50%', width: 22, height: 22,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13, fontWeight: 900,
                  }}>✓</div>
                )}
                <div style={{ fontSize: 40, marginBottom: 10 }}>{w.emoji}</div>
                <div style={{
                  fontFamily: 'Oswald, sans-serif', fontWeight: 700,
                  fontSize: 15, color: isSelected ? w.color : '#ddd',
                  letterSpacing: '0.03em', marginBottom: 6,
                }}>
                  {w.name.toUpperCase()}
                </div>
                <BrandBadge brand={w.brand} />
                <div style={{ color: '#666', fontSize: 11, marginTop: 6, fontStyle: 'italic' }}>
                  {w.finisher}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Footer nav */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        background: '#0d0d0d', borderTop: '1px solid #2a2a2a',
        padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        zIndex: 20,
      }}>
        <Button onClick={onBack} variant="ghost">← Back</Button>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {selected.map(id => {
            const w = WRESTLERS.find(x => x.id === id)
            return <WrestlerBadge key={id} wrestler={w} />
          })}
        </div>
        <Button onClick={onNext} disabled={count < min} variant="primary">
          Build Storyline →
        </Button>
      </div>
    </div>
  )
}

// ─── SCREEN: BUILD STORYLINE ──────────────────────────────────────────────────

function BuildStorylineScreen({ roster, scenes, onAddScene, onRemoveScene, onPlay, onBack }) {
  const [type, setType] = useState(SCENE_TYPES[0].id)
  const [wrestlerA, setWrestlerA] = useState(roster[0]?.id || '')
  const [wrestlerB, setWrestlerB] = useState(roster[1]?.id || '')
  const [customText, setCustomText] = useState('')
  const [templateIdx, setTemplateIdx] = useState(0)

  const sceneType = SCENE_TYPES.find(s => s.id === type)

  function buildDescription() {
    if (customText.trim()) return customText.trim()
    const tpl = sceneType.templates[templateIdx] || sceneType.templates[0]
    const a = roster.find(w => w.id === wrestlerA)
    const b = roster.find(w => w.id === wrestlerB)
    return tpl
      .replace(/{A}/g, a?.name || 'Superstar A')
      .replace(/{B}/g, b?.name || 'Superstar B')
  }

  function handleAdd() {
    const a = roster.find(w => w.id === wrestlerA)
    const b = sceneType.needsTarget ? roster.find(w => w.id === wrestlerB) : null
    onAddScene({
      id: Date.now(),
      typeId: type,
      type: sceneType,
      wrestlerA: a,
      wrestlerB: b,
      description: buildDescription(),
    })
    setCustomText('')
    setTemplateIdx(0)
  }

  const canAdd = wrestlerA && (!sceneType.needsTarget || (wrestlerB && wrestlerB !== wrestlerA))

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 120 }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(180deg, #000d1a 0%, #0a0a0a 100%)',
        padding: '28px 24px 20px', borderBottom: '2px solid #4169E133',
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ fontSize: 11, color: '#4169E1', fontFamily: 'Oswald', letterSpacing: '0.3em', marginBottom: 6 }}>
            STEP 2 OF 2
          </div>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: 36, letterSpacing: '0.05em' }}>
            BUILD YOUR STORYLINE
          </div>
          <div style={{ color: '#888', fontSize: 14, marginTop: 4 }}>
            Add scenes to your show. Drag in as many as you want!
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '28px 16px', display: 'flex', flexDirection: 'column', gap: 28 }}>

        {/* Scene builder */}
        <div style={{ background: '#111', borderRadius: 14, padding: 24, border: '1px solid #222' }}>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: 22, color: '#FFD700', marginBottom: 20, letterSpacing: '0.05em' }}>
            ➕ ADD A SCENE
          </div>

          {/* Scene type picker */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, color: '#888', fontFamily: 'Oswald', letterSpacing: '0.2em', marginBottom: 10 }}>SCENE TYPE</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {SCENE_TYPES.map(s => (
                <button key={s.id} onClick={() => { setType(s.id); setTemplateIdx(0); setCustomText('') }} style={{
                  background: type === s.id ? s.color : '#1a1a1a',
                  color: type === s.id ? '#fff' : '#aaa',
                  border: `1px solid ${type === s.id ? s.color : '#333'}`,
                  borderRadius: 6, padding: '8px 14px',
                  fontFamily: 'Oswald', fontWeight: 700, fontSize: 13,
                  letterSpacing: '0.08em', cursor: 'pointer', transition: 'all 0.15s',
                }}>
                  {s.icon} {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Wrestlers */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
            <div style={{ flex: 1, minWidth: 160 }}>
              <div style={{ fontSize: 12, color: '#888', fontFamily: 'Oswald', letterSpacing: '0.2em', marginBottom: 8 }}>
                {sceneType.needsTarget ? 'WRESTLER A' : 'WRESTLER'}
              </div>
              <select value={wrestlerA} onChange={e => setWrestlerA(Number(e.target.value))} style={{
                width: '100%', background: '#0d0d0d', color: '#fff', border: '1px solid #333',
                borderRadius: 6, padding: '10px 12px', fontFamily: 'Oswald', fontSize: 14,
              }}>
                {roster.map(w => <option key={w.id} value={w.id}>{w.emoji} {w.name}</option>)}
              </select>
            </div>
            {sceneType.needsTarget && (
              <div style={{ flex: 1, minWidth: 160 }}>
                <div style={{ fontSize: 12, color: '#888', fontFamily: 'Oswald', letterSpacing: '0.2em', marginBottom: 8 }}>
                  WRESTLER B
                </div>
                <select value={wrestlerB} onChange={e => setWrestlerB(Number(e.target.value))} style={{
                  width: '100%', background: '#0d0d0d', color: '#fff', border: '1px solid #333',
                  borderRadius: 6, padding: '10px 12px', fontFamily: 'Oswald', fontSize: 14,
                }}>
                  {roster.filter(w => w.id !== wrestlerA).map(w => (
                    <option key={w.id} value={w.id}>{w.emoji} {w.name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Template picker */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: '#888', fontFamily: 'Oswald', letterSpacing: '0.2em', marginBottom: 8 }}>
              CHOOSE A TEMPLATE (or write your own below)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {sceneType.templates.map((t, i) => {
                const a = roster.find(w => w.id === wrestlerA)
                const b = roster.find(w => w.id === wrestlerB)
                const preview = t
                  .replace(/{A}/g, a?.name || '?')
                  .replace(/{B}/g, b?.name || '?')
                return (
                  <label key={i} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10,
                    background: templateIdx === i && !customText ? '#1a1a1a' : '#0d0d0d',
                    border: `1px solid ${templateIdx === i && !customText ? sceneType.color : '#2a2a2a'}`,
                    borderRadius: 6, padding: '10px 14px', cursor: 'pointer',
                  }}>
                    <input type="radio" checked={templateIdx === i && !customText} onChange={() => { setTemplateIdx(i); setCustomText('') }}
                      style={{ marginTop: 3, accentColor: sceneType.color }} />
                    <span style={{ color: '#ccc', fontSize: 14, lineHeight: 1.5 }}>{preview}</span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* Custom text */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, color: '#888', fontFamily: 'Oswald', letterSpacing: '0.2em', marginBottom: 8 }}>
              ✏️ OR WRITE YOUR OWN SCENE
            </div>
            <textarea
              value={customText}
              onChange={e => setCustomText(e.target.value)}
              placeholder="Write exactly what happens in this scene..."
              rows={3}
              style={{
                width: '100%', background: '#0d0d0d', color: '#fff', border: '1px solid #333',
                borderRadius: 6, padding: '12px', fontFamily: 'Roboto', fontSize: 14,
                resize: 'vertical', outline: 'none',
              }}
            />
          </div>

          <Button onClick={handleAdd} disabled={!canAdd} variant="primary" style={{ width: '100%', fontSize: 16, padding: '14px' }}>
            {sceneType.icon} ADD THIS SCENE
          </Button>
        </div>

        {/* Scene list */}
        {scenes.length > 0 && (
          <div>
            <div style={{ fontFamily: 'Bebas Neue', fontSize: 22, color: '#fff', marginBottom: 16, letterSpacing: '0.05em' }}>
              YOUR STORYLINE — {scenes.length} SCENE{scenes.length !== 1 ? 'S' : ''}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {scenes.map((scene, idx) => (
                <div key={scene.id} style={{
                  background: '#111', border: `1px solid ${scene.type.color}44`,
                  borderLeft: `4px solid ${scene.type.color}`,
                  borderRadius: 8, padding: '14px 16px',
                  display: 'flex', alignItems: 'flex-start', gap: 14,
                  animation: 'slideInUp 0.3s ease both',
                }}>
                  <div style={{
                    background: scene.type.color, borderRadius: 6, width: 36, height: 36,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 18, flexShrink: 0,
                  }}>
                    {scene.type.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontFamily: 'Oswald', fontSize: 11, color: scene.type.color, letterSpacing: '0.15em' }}>
                        SCENE {idx + 1} · {scene.type.label}
                      </span>
                    </div>
                    <div style={{ color: '#ddd', fontSize: 14, lineHeight: 1.5 }}>{scene.description}</div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                      {scene.wrestlerA && <WrestlerBadge wrestler={scene.wrestlerA} />}
                      {scene.wrestlerB && <WrestlerBadge wrestler={scene.wrestlerB} />}
                    </div>
                  </div>
                  <button onClick={() => onRemoveScene(scene.id)} style={{
                    background: 'none', border: 'none', color: '#555', cursor: 'pointer',
                    fontSize: 18, padding: 4, flexShrink: 0,
                  }}>✕</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer nav */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        background: '#0d0d0d', borderTop: '1px solid #2a2a2a',
        padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 20,
      }}>
        <Button onClick={onBack} variant="ghost">← Back</Button>
        <span style={{ color: '#666', fontSize: 13 }}>{scenes.length} scene{scenes.length !== 1 ? 's' : ''} added</span>
        <Button onClick={onPlay} disabled={scenes.length === 0} variant="gold" style={{ fontSize: 16, padding: '12px 32px' }}>
          ▶ WATCH THE SHOW
        </Button>
      </div>
    </div>
  )
}

// ─── SCREEN: SHOW PLAYER ──────────────────────────────────────────────────────

function ShowPlayerScreen({ scenes, onRestart }) {
  // phases: 'intro' → 'scene-X' → 'outro'
  const [phase, setPhase] = useState('intro')
  const [sceneIdx, setSceneIdx] = useState(-1)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(false)
    const t1 = setTimeout(() => setVisible(true), 50)
    return () => clearTimeout(t1)
  }, [phase, sceneIdx])

  // Auto-advance from intro
  useEffect(() => {
    if (phase === 'intro') {
      const t = setTimeout(() => { setSceneIdx(0); setPhase('scene') }, 3800)
      return () => clearTimeout(t)
    }
  }, [phase])

  function goNext() {
    const next = sceneIdx + 1
    if (next >= scenes.length) {
      setPhase('outro')
    } else {
      setSceneIdx(next)
      setPhase('scene')
    }
  }

  const currentScene = phase === 'scene' ? scenes[sceneIdx] : null

  // ── INTRO ──
  if (phase === 'intro') {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: '#000', animation: 'flashRed 2s ease',
        padding: 24, textAlign: 'center',
      }}>
        <div style={{
          fontFamily: 'Bebas Neue', fontSize: 18, letterSpacing: '0.6em', color: '#DC143C',
          opacity: visible ? 1 : 0, transition: 'opacity 0.6s', marginBottom: 20,
        }}>
          TONIGHT ON WWE
        </div>
        <div style={{
          fontFamily: 'Bebas Neue', fontSize: 'clamp(48px, 10vw, 90px)',
          background: 'linear-gradient(135deg, #FFD700, #FFA500)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          opacity: visible ? 1 : 0, transition: 'opacity 0.8s 0.3s',
          lineHeight: 1,
        }}>
          THE SHOW<br />BEGINS NOW
        </div>
        <div style={{
          width: 200, height: 3,
          background: 'linear-gradient(90deg, transparent, #DC143C, transparent)',
          margin: '28px auto',
          opacity: visible ? 1 : 0, transition: 'opacity 0.8s 0.8s',
        }} />
        <div style={{
          color: '#888', fontSize: 15, fontFamily: 'Oswald',
          letterSpacing: '0.2em',
          opacity: visible ? 1 : 0, transition: 'opacity 0.8s 1.2s',
        }}>
          {scenes.length} SCENE{scenes.length !== 1 ? 'S' : ''} TONIGHT
        </div>
      </div>
    )
  }

  // ── SCENE ──
  if (phase === 'scene' && currentScene) {
    const s = currentScene
    const isLast = sceneIdx === scenes.length - 1
    const bgColor = s.type.id === 'titlewin' ? '#0d0900' :
                    s.type.id === 'betrayal' ? '#0d0000' :
                    s.type.id === 'alliance' ? '#000d03' : '#050510'
    return (
      <div style={{
        minHeight: '100vh', background: bgColor,
        display: 'flex', flexDirection: 'column',
      }}>
        {/* Progress bar */}
        <div style={{ height: 4, background: '#111', position: 'relative' }}>
          <div style={{
            height: '100%', background: s.type.color,
            width: `${((sceneIdx + 1) / scenes.length) * 100}%`,
            transition: 'width 0.5s ease',
          }} />
        </div>

        {/* Scene number */}
        <div style={{
          padding: '20px 24px 0',
          fontFamily: 'Oswald', fontSize: 12, color: '#555', letterSpacing: '0.3em',
          opacity: visible ? 1 : 0, transition: 'opacity 0.5s',
        }}>
          SCENE {sceneIdx + 1} OF {scenes.length}
        </div>

        {/* Main content */}
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: '24px 24px 100px', textAlign: 'center',
        }}>

          {/* Scene type badge */}
          <div style={{
            background: s.type.color, color: '#fff',
            fontFamily: 'Bebas Neue', fontSize: 13, letterSpacing: '0.3em',
            padding: '6px 20px', borderRadius: 4, marginBottom: 32,
            opacity: visible ? 1 : 0, transition: 'opacity 0.5s 0.1s',
          }}>
            {s.type.icon} {s.type.label}
          </div>

          {/* Wrestler A */}
          {s.wrestlerA && (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              marginBottom: s.wrestlerB ? 20 : 32,
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateX(0)' : 'translateX(-60px)',
              transition: 'all 0.6s 0.2s',
            }}>
              <div style={{ fontSize: 72, marginBottom: 8 }}>{s.wrestlerA.emoji}</div>
              <div style={{
                fontFamily: 'Bebas Neue', fontSize: 'clamp(28px, 6vw, 52px)',
                color: s.wrestlerA.color, letterSpacing: '0.05em',
              }}>
                {s.wrestlerA.name.toUpperCase()}
              </div>
              <BrandBadge brand={s.wrestlerA.brand} />
            </div>
          )}

          {/* VS / connector */}
          {s.wrestlerB && (
            <div style={{
              fontFamily: 'Bebas Neue', fontSize: 28, color: '#333',
              letterSpacing: '0.3em', marginBottom: 20,
              opacity: visible ? 1 : 0, transition: 'opacity 0.4s 0.5s',
            }}>
              VS
            </div>
          )}

          {/* Wrestler B */}
          {s.wrestlerB && (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              marginBottom: 36,
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateX(0)' : 'translateX(60px)',
              transition: 'all 0.6s 0.4s',
            }}>
              <div style={{ fontSize: 72, marginBottom: 8 }}>{s.wrestlerB.emoji}</div>
              <div style={{
                fontFamily: 'Bebas Neue', fontSize: 'clamp(28px, 6vw, 52px)',
                color: s.wrestlerB.color, letterSpacing: '0.05em',
              }}>
                {s.wrestlerB.name.toUpperCase()}
              </div>
              <BrandBadge brand={s.wrestlerB.brand} />
            </div>
          )}

          {/* Description */}
          <div style={{
            maxWidth: 600, background: '#0d0d0d',
            border: `1px solid ${s.type.color}44`,
            borderLeft: `4px solid ${s.type.color}`,
            borderRadius: 8, padding: '20px 24px',
            color: '#e0e0e0', fontSize: 'clamp(16px, 3vw, 22px)',
            lineHeight: 1.6, fontStyle: 'italic',
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0)' : 'translateY(30px)',
            transition: 'all 0.6s 0.6s',
          }}>
            "{s.description}"
          </div>

          {/* Special title win flash */}
          {s.type.id === 'titlewin' && visible && (
            <div style={{
              fontFamily: 'Bebas Neue', fontSize: 'clamp(28px, 5vw, 44px)',
              color: '#FFD700', letterSpacing: '0.1em', marginTop: 28,
              animation: 'glow 1.5s ease infinite, fadeIn 0.5s ease 1.2s both',
            }}>
              🏆 NEW CHAMPION! 🏆
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          position: 'fixed', bottom: 0, left: 0, right: 0,
          background: 'rgba(10,10,10,0.95)', borderTop: '1px solid #1a1a1a',
          padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          backdropFilter: 'blur(8px)',
        }}>
          <div style={{ color: '#555', fontSize: 13, fontFamily: 'Oswald', letterSpacing: '0.1em' }}>
            {isLast ? 'FINAL SCENE' : `NEXT: SCENE ${sceneIdx + 2}`}
          </div>
          <Button onClick={goNext} variant={isLast ? 'gold' : 'primary'} style={{ fontSize: 16, padding: '12px 32px' }}>
            {isLast ? '🎬 SEE THE ENDING' : '▶ NEXT SCENE'}
          </Button>
        </div>
      </div>
    )
  }

  // ── OUTRO ──
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at center, #1a0800 0%, #0a0a0a 70%)',
      padding: 24, textAlign: 'center',
    }}>
      <div style={{
        fontSize: 72, marginBottom: 20,
        opacity: visible ? 1 : 0, transition: 'opacity 0.6s',
        animation: visible ? 'pulse 2s ease infinite' : 'none',
      }}>
        🏆
      </div>

      <div style={{
        fontFamily: 'Bebas Neue', fontSize: 'clamp(40px, 8vw, 72px)',
        background: 'linear-gradient(135deg, #FFD700, #FFA500)',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        opacity: visible ? 1 : 0, transition: 'opacity 0.6s 0.2s',
        lineHeight: 1, marginBottom: 12,
      }}>
        THAT'S A WRAP!
      </div>

      <div style={{
        color: '#888', fontSize: 16, fontFamily: 'Oswald', letterSpacing: '0.15em',
        marginBottom: 40,
        opacity: visible ? 1 : 0, transition: 'opacity 0.6s 0.5s',
      }}>
        CREATED BY BRENDAN · {scenes.length} EPIC SCENES
      </div>

      <div style={{
        display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center',
        opacity: visible ? 1 : 0, transition: 'opacity 0.6s 0.8s',
      }}>
        <Button onClick={onRestart} variant="gold" style={{ fontSize: 16, padding: '14px 32px' }}>
          🎬 CREATE ANOTHER SHOW
        </Button>
      </div>

      {/* Scene recap */}
      <div style={{
        marginTop: 48, maxWidth: 600, width: '100%',
        opacity: visible ? 1 : 0, transition: 'opacity 0.6s 1s',
      }}>
        <div style={{ fontFamily: 'Bebas Neue', fontSize: 20, color: '#555', letterSpacing: '0.1em', marginBottom: 16 }}>
          TONIGHT'S RECAP
        </div>
        {scenes.map((s, i) => (
          <div key={s.id} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '10px 0', borderBottom: '1px solid #1a1a1a',
          }}>
            <span style={{
              background: s.type.color, width: 28, height: 28, borderRadius: 6,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, flexShrink: 0,
            }}>{s.type.icon}</span>
            <span style={{ color: '#888', fontSize: 12, fontFamily: 'Oswald', minWidth: 60 }}>
              SCENE {i + 1}
            </span>
            <span style={{ color: '#ccc', fontSize: 13, textAlign: 'left', lineHeight: 1.4 }}>
              {s.description}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── APP ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen] = useState('home')   // home | pick | build | show
  const [selectedIds, setSelectedIds] = useState([])
  const [scenes, setScenes] = useState([])

  const roster = WRESTLERS.filter(w => selectedIds.includes(w.id))

  function toggleWrestler(id) {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  function addScene(scene) {
    setScenes(prev => [...prev, scene])
  }

  function removeScene(id) {
    setScenes(prev => prev.filter(s => s.id !== id))
  }

  function restart() {
    setSelectedIds([])
    setScenes([])
    setScreen('home')
  }

  return (
    <>
      <style>{globalStyles}</style>
      {screen === 'home'  && <HomeScreen onStart={() => setScreen('pick')} />}
      {screen === 'pick'  && (
        <PickWrestlersScreen
          selected={selectedIds}
          onToggle={toggleWrestler}
          onNext={() => setScreen('build')}
          onBack={() => setScreen('home')}
        />
      )}
      {screen === 'build' && (
        <BuildStorylineScreen
          roster={roster}
          scenes={scenes}
          onAddScene={addScene}
          onRemoveScene={removeScene}
          onPlay={() => setScreen('show')}
          onBack={() => setScreen('pick')}
        />
      )}
      {screen === 'show'  && (
        <ShowPlayerScreen
          scenes={scenes}
          onRestart={restart}
        />
      )}
    </>
  )
}
