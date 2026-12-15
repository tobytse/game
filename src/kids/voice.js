// A single buffer keeps the whole example in time, including on mobile Safari.
export function soundsFor(entry) {
  return [entry.sound,...entry.reading.split(' '),'ge3',entry.sound]
}

let context,recordings
const playing = new Set()
let request = 0

async function loadVoice() {
  const [audio,index] = await Promise.all([fetch('./cantonese.mp3'),fetch('./cantonese.json')])
  if (!audio.ok || !index.ok) throw new Error('Missing Cantonese audio')
  return {buffer:await context.decodeAudioData(await audio.arrayBuffer()),clips:await index.json()}
}

function enableSound() {
  const Audio = window.AudioContext || window.webkitAudioContext
  context ??= new Audio()
  return context.resume()
}

export function stopVoice() {
  request++
  for (const source of playing) source.stop()
  playing.clear()
}

export async function readAloud(entry,onError) {
  stopVoice()
  const current = request
  try {
    await enableSound()
    recordings ??= loadVoice()
    const {buffer,clips} = await recordings
    if (current !== request) return
    let when = context.currentTime + .03
    for (const [index,syllable] of soundsFor(entry).entries()) {
      const [start,duration] = clips[syllable]
      const source = context.createBufferSource()
      source.buffer = buffer
      source.connect(context.destination)
      source.onended = () => playing.delete(source)
      playing.add(source)
      source.start(when,start,duration)
      when += duration + (index === 0 ? .35 : 0)
    }
  } catch {
    recordings = null
    if (current === request) {
      stopVoice()
      onError()
    }
  }
}

export async function celebrate(unlocked = false) {
  try {
    await enableSound()
    const melody = [523,659,784,1047]
    if (unlocked) melody.push(784,988,1175,1568)
    for (const [i,pitch] of melody.entries()) {
      const at = context.currentTime + i*.095 + (i >= 4 ? .61 : 0)
      const bell = context.createOscillator()
      const envelope = context.createGain()
      bell.frequency.value = pitch
      envelope.gain.setValueAtTime(.001,at)
      envelope.gain.exponentialRampToValueAtTime(.11,at+.014)
      envelope.gain.exponentialRampToValueAtTime(.001,at+.37)
      bell.connect(envelope).connect(context.destination)
      bell.start(at)
      bell.stop(at+.4)
    }
  } catch { /* The visual reward also works in silent mode. */ }
}
