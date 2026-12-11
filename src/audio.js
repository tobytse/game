const moods = {
 normal:['Pixel Quest',132], combo:['Combo Overdrive',166], danger:['Critical HP',112],
 countdown:['Final Countdown',195], revision:['Memory Training',112],
 victory:['Stage Clear',144], defeat:['Game Over',62],
}
// Traditional Korobeiniki melody, with an original synthesized accompaniment.
// Each entry is [MIDI note, beats].
const melody = [
 [76,1],[71,.5],[72,.5],[74,1],[72,.5],[71,.5],[69,1],[69,.5],[72,.5],[76,1],[74,.5],[72,.5],
 [71,1.5],[72,.5],[74,1],[76,1],[72,1],[69,1],[69,2],[74,1.5],[77,.5],[81,1],[79,.5],[77,.5],
 [76,1.5],[72,.5],[76,1],[74,.5],[72,.5],[71,1],[71,.5],[72,.5],[74,1],[76,1],[72,1],[69,1],[69,2],
]
const cues = {
 correct:[72,79,84], incorrect:[59,53], critical:[79,84,88,91], timeout:[55,50,43],
 burst3:[72,76,79,84,88], burst6:[74,81,86,90,93,98], burstUltimate:[69,76,81,84,88,93,96,100],
 counter:[41,37,32], crystal:[84,91,96,100], captured:[67,72,76,84], escape:[64,67,64,71],
 conquered:[72,76,79,84,91,96], boss:[60,67,72,76,79,84,88], defeat:[64,61,57,52,45],
 revive:[55,62,67,74,79], warning2:[75], warning1:[83],
}
const pitch = midi => 440 * 2 ** ((midi - 69) / 12)
const hugCue = [
 [87,59,.017,.122,.24,'triangle'],[98,78,.020,.084,.12,'sine'],
 [74,74,.134,.10,.15,'triangle'],[79,79,.205,.125,.144,'triangle'],
 [86,86,.276,.18,.18,'sine'],[98,98,.289,.15,.053,'sine'],
]
export function createAudio(getSettings) {
  let context, music, effects, pulse, next, index = 0, mood = 'normal', playing = false, preview
  const voices = new Set()
  const musicVoices = new Set()
  function volumes() {
    if (!context || context.state === 'closed') return
    const s = getSettings()
    music.gain.setTargetAtTime(s.music ? s.musicVolume : 0,context.currentTime,.02)
    effects.gain.setTargetAtTime(s.effects ? s.effectsVolume : 0,context.currentTime,.02)
  }
  async function unlock() {
    try {
      if (!context || context.state === 'closed') {
        const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
        if (!Audio) return false
        context = new Audio()
        const compressor = context.createDynamicsCompressor()
        music = context.createGain()
        effects = context.createGain()
        music.connect(compressor)
        effects.connect(compressor)
        compressor.connect(context.destination)
        volumes()
      }
      if (context.state !== 'running') await context.resume()
      return context.state === 'running'
    } catch { return false }
  }
  function tone(note,at,length,type,volume,bus,endNote) {
    if (!context || context.state !== 'running') return
    try {
      const osc = context.createOscillator()
      const envelope = context.createGain()
      osc.type = type
      osc.frequency.value = pitch(note)
      if (endNote !== undefined) {
        osc.frequency.setValueAtTime(pitch(note),at)
        osc.frequency.exponentialRampToValueAtTime(pitch(endNote),at+length*.75)
      }
      envelope.gain.setValueAtTime(0.001,at)
      envelope.gain.exponentialRampToValueAtTime(volume,at + .008)
      envelope.gain.exponentialRampToValueAtTime(.001,at + length)
      osc.connect(envelope)
      envelope.connect(bus)
      voices.add(osc)
      if (bus === music) musicVoices.add(osc)
      osc.onended = () => { voices.delete(osc); musicVoices.delete(osc); osc.disconnect(); envelope.disconnect() }
      osc.start(at)
      osc.stop(at + length + .01)
    } catch { /* audio is optional */ }
  }
  function schedule() {
    if (!context || context.state !== 'running' || (!playing && !preview)) return
    const bpm = moods[getSettings().dynamic ? mood : 'normal'][1]
    const beat = 60 / bpm
    if (next < context.currentTime) next = context.currentTime + .025
    while (next < context.currentTime + .13) {
      const [note,beats] = melody[index % melody.length]
      const root = [45,45,52,45,53,52,45,52][Math.floor(index / 4) % 8]
      tone(note,next,beat * beats * .92,'square',.055,music)
      tone(root,next,beat * beats * .8,'triangle',.15,music)
      tone(root+19,next + beat * .18,beat * .23,'sine',.10,music)
      if (index % 2 === 0) tone(28,next,.075,'triangle',.20,music)
      if (index % 2 === 1) tone(103,next,.025,'square',.014,music)
      next += beat * beats
      index++
    }
  }
  function stopMusic() {
    clearInterval(pulse)
    pulse = undefined
    for (const voice of musicVoices) { try { voice.stop() } catch {} }
  }
  function sync() {
    if ((playing || preview) && context && getSettings().music) {
      if (!pulse) {
        next = context.currentTime + .03
        pulse = setInterval(schedule,45)
        schedule()
      }
    } else stopMusic()
  }
  return {
    unlock,
    refresh() { volumes(); sync() },
    setMood(value) { mood = value },
    active(value) { playing = value; sync() },
    stop() {
      playing = false
      clearTimeout(preview)
      preview = undefined
      stopMusic()
      for (const voice of voices) { try { voice.stop() } catch {} }
    },
    cue(name) {
      if (context?.state !== 'running' || !getSettings().effects) return
      if (name === 'hug') {
        const at = context.currentTime
        for (const [note,endNote,delay,length,volume,type] of hugCue) {
          tone(note,at+delay,length,type,volume,effects,endNote)
        }
        return
      }
      const sequence = cues[name]
      if (!sequence) return
      const type = ['counter','incorrect','timeout','defeat'].includes(name) ? 'sawtooth' : 'square'
      sequence.forEach((note,i) => tone(note,context.currentTime + .017 + i * .09,.12,type,.105,effects))
    },
    async preview() {
      if (!getSettings().music || !(await unlock())) return false
      clearTimeout(preview)
      preview = setTimeout(() => { preview = undefined; sync() },5000)
      sync()
      return true
    },
    label() { return moods[getSettings().dynamic ? mood : 'normal'][0] },
  }
}
