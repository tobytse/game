import {byId,collections,concepts} from './questions.js'
import {currentFlashQuestion,flashPool,flashSetSize,rateFlash,startFlashSet} from './flashcards.js'
import {studyFeedback} from './study-points.js'

export function createFlashUI({stage,controls,getFlash,escape,store,animate,challenge}) {
  let picking = false
  const cardCount = count => `${count} ${count === 1 ? 'card' : 'cards'}`
  const button = (action,label,style = 'secondary',extra = '') =>
    `<button class="${style}" data-flash="${action}" ${extra}>${label}</button>`

  function render() {
    const flash = getFlash()
    const session = flash.session
    const question = currentFlashQuestion(session)
    let actions
    if (picking || !session) {
      const size = flashPool(flash).length
      const choices = [['all','All Cards'],...collections.map(c => [c.id,c.name]),['custom','Choose individual cards']]
      stage.innerHTML = `<div class="flash-setup"><p class="kicker">Study at your pace</p><h2>Flash Card Mode</h2>
        <label class="setting">Study deck<select id="flash-scope">${choices.map(([id,name]) =>
          `<option value="${id}" ${id === flash.scope ? 'selected' : ''}>${escape(name)}</option>`).join('')}</select></label>
        <p class="flash-count" role="status">${size ? `${cardCount(Math.min(size,flashSetSize))} per set · ${size} available` : 'Choose at least one card.'}</p>
        ${flash.scope === 'custom' ? `<div class="flash-items">${collections.map(group => `<details>
          <summary>${escape(group.name)}</summary>
          <ul>${concepts.filter(c => c.group === group.id).map(c => `<li><label>
            <input type="checkbox" data-flash-item="${escape(c.id)}" ${flash.items.includes(c.id) ? 'checked' : ''}>
            ${escape(c.name)}</label></li>`).join('')}</ul></details>`).join('')}</div>` : ''}</div>`
      actions = button('new','Start Set','primary',size ? '' : 'disabled') +
        (session ? button('resume','Resume Set') : '')
    } else if (!question) {
      stage.innerHTML = `<div class="flash-card flash-summary"><p class="kicker">Set complete</p><h2>${cardCount(session.cards.length)} learned</h2>
        ${session.review.length ? `<h3>Cards you reviewed again</h3><ul>${session.review.map(i =>
          `<li>${escape(byId.get(session.cards[i].id).name)}</li>`).join('')}</ul>` : '<p>You remembered every card on the first try.</p>'}
        </div>`
      actions = button('new','New Set','primary',flashPool(flash).length ? '' : 'disabled') +
        (session.review.length ? button('retry','Review Again Cards') : '')
    } else {
      const answer = question.choices.find(choice => choice.correct)
      const study = studyFeedback(question,answer.text)
      const progress = session.cards.length-session.queue.length
      stage.innerHTML = `<div class="flash-progress"><span>${escape(collections.find(c => c.id === byId.get(question.id).group).name)}</span>
        <b>${progress}/${session.cards.length} learned</b></div>
        <article class="flash-card" ${session.revealed ? 'data-revealed' : ''}>
        <h2 tabindex="-1" id="flash-heading">${escape(question.prompt)}</h2>
        ${session.revealed ? `<div class="flash-answer"><h3>${escape(answer.text)}</h3>
          ${study?.points.length ? `<ul>${study.points.map(point => `<li>${escape(point)}</li>`).join('')}</ul>` : ''}
          ${study?.note ? `<p>${escape(study.note)}</p>` : ''}
          ${study?.source ? `<p class="feedback-source">${escape(study.source)}</p>` : ''}</div>` : ''}
        </article>`
      actions = session.revealed ? button('again','Again')+button('got','Got It','primary') :
        button('flip','Show Answer','primary')
    }
    controls.innerHTML = `<div class="flash-actions">${actions}</div><div class="flash-navigation">
      ${button('challenge','Challenge Mode')}${!picking && session ? button('deck','Deck') : ''}</div>`
  }

  controls.addEventListener('click',event => {
    const action = event.target.closest('[data-flash]')?.dataset.flash
    if (!action) return
    const flash = getFlash()
    const session = flash.session
    let pose = 'study-ready'
    switch (action) {
      case 'challenge': challenge(); return
      case 'deck': picking = true; break
      case 'resume': picking = false; break
      case 'new':
      case 'retry': {
        const review = action === 'retry'
        const pool = review ? session.review.map(i => byId.get(session.cards[i].id)) : flashPool(flash)
        if (!startFlashSet(flash,pool,Math.random,{review})) return
        picking = false
        break
      }
      case 'flip': session.revealed = true; pose = 'study-flip'; break
      case 'again':
      case 'got':
        if (!rateFlash(session,action === 'again')) return
        pose = session.queue.length ? (action === 'again' ? 'study-again' : 'study-bump') : 'study-done'
        break
    }
    animate(pose)
    store()
    render()
    if (action !== 'flip') window.scrollTo(0,0)
    // The toolbar is rebuilt after each action. Keep keyboard focus in it.
    if (event.detail === 0) controls.querySelector('.flash-actions button:enabled')?.focus({preventScroll:true})
  })

  stage.addEventListener('change',event => {
    const flash = getFlash()
    if (event.target.id === 'flash-scope') {
      flash.scope = event.target.value
      flash.seen = []
      store()
      render()
      stage.querySelector('#flash-scope').focus({preventScroll:true})
    } else if (event.target.dataset.flashItem) {
      const id = event.target.dataset.flashItem
      flash.items = event.target.checked ? [...new Set([...flash.items,id])] : flash.items.filter(item => item !== id)
      flash.seen = []
      store()
      const count = flash.items.length
      stage.querySelector('.flash-count').textContent = count ? `${cardCount(Math.min(count,flashSetSize))} per set · ${count} available` : 'Choose at least one card.'
      controls.querySelector('[data-flash="new"]').disabled = !count
    }
  })

  return {render,reset() { picking = false }}
}
