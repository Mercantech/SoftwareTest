import { useState } from 'react'
import type { Lang } from '../i18n/LanguageContext'
import './festivalDemo.css'

type Guest = 'Alma' | 'Noah'
type Action = 'reserve' | 'confirm' | 'receipt'
type State = {
  owner: Guest | null
  confirmed: boolean
  refused: Guest | null
  last: { action: Action; guest: Guest } | null
}

const initial: State = { owner: null, confirmed: false, refused: null, last: null }
const runId = '46b50e95-7f66-4caf-979d-bfff800d4968'
const reservationId = '6b9f302a-4149-48e8-92bf-cae3c0590cd2'
const runPath = '/api/runs/' + runId
const price = 350

function step(state: State, guest: Guest, action: Action): State {
  const next = { ...state, last: { action, guest } }
  if (action === 'reserve') {
    if (state.owner) return { ...next, refused: guest }
    return { ...next, owner: guest }
  }
  if (action === 'confirm' && guest === state.owner) return { ...next, confirmed: true }
  return next
}

function exchange(state: State) {
  const call = state.last
  if (!call) return { method: 'POST', path: '/api/runs', status: 201, body: { runId, available: 1, unitPrice: price, currency: 'DKK' } }
  const base = runPath + '/reservations'
  if (call.action === 'reserve') {
    return state.owner === call.guest
      ? { method: 'POST', path: base, status: 201, body: { reservationId, guest: call.guest, status: 'reserved', available: 0 } }
      : { method: 'POST', path: base, status: 409, body: { code: 'sold_out', available: 0 } }
  }
  const path = base + '/' + reservationId + '/' + call.action
  const method = call.action === 'receipt' ? 'GET' : 'POST'
  if (state.owner !== call.guest) return { method, path, status: 403, body: { code: 'wrong_guest' } }
  if (call.action === 'confirm') return { method, path, status: 200, body: { reservationId, status: 'confirmed' } }
  if (!state.confirmed) return { method, path, status: 409, body: { code: 'not_confirmed' } }
  return { method, path, status: 200, body: { reservationId, guest: call.guest, quantity: 1, amount: price, currency: 'DKK' } }
}

export function FestivalDemo({ lang, sessionKey, id }: { lang: Lang; sessionKey?: string; id?: string }) {
  const da = lang === 'da'
  const key = sessionKey && 'festival-demo-v1/' + sessionKey
  const [state, setState] = useState<State>(() => {
    if (!key) return initial
    try {
      const saved = sessionStorage.getItem(key)
      if (saved) {
        const s: State = JSON.parse(saved)
        const guest = (value: unknown) => value === 'Alma' || value === 'Noah'
        if ((s.owner === null || guest(s.owner)) && typeof s.confirmed === 'boolean' &&
          (s.refused === null || guest(s.refused)) && (s.last === null ||
          (guest(s.last?.guest) && ['reserve', 'confirm', 'receipt'].includes(s.last.action)))) return s
      }
    } catch { /* Storage is optional in private browsing. */ }
    return initial
  })

  function update(next: State) {
    setState(next)
    if (key) {
      try { sessionStorage.setItem(key, JSON.stringify(next)) } catch { /* Continue in memory. */ }
    }
  }

  const response = exchange(state)
  const receiptShown = response.status === 200 && state.last?.action === 'receipt'
  return (
    <section className="festival-demo" id={id} tabIndex={id ? -1 : undefined} aria-label={da ? 'Billetdemo' : 'Ticket demo'} lang={lang}>
      <header className="festival-demo__head">
        <div>
          <strong>{da ? 'Festivalens billetluge' : 'Festival ticket office'}</strong>
          <small>{da ? 'Simuleret billetsalg · 350 kr. pr. billet' : 'Simulated ticket sale · DKK 350 per ticket'}</small>
        </div>
        <output className="festival-demo__stock">{state.owner ? '0' : '1'} {da ? 'tilbage' : 'left'}</output>
      </header>
      <div className="festival-demo__guests">
        {(['Alma', 'Noah'] as const).map((guest) => {
          const owns = state.owner === guest
          const message = owns
            ? state.confirmed ? (da ? 'Køb bekræftet. Din billet er klar.' : 'Purchase confirmed. Your ticket is ready.')
              : (da ? 'Reserveret. Du mangler at bekræfte købet.' : 'Reserved. You still need to confirm the purchase.')
            : state.refused === guest ? (da ? 'Udsolgt. Du har ikke købt en billet.' : 'Sold out. You have not bought a ticket.')
              : (da ? 'Ingen reservation endnu.' : 'No reservation yet.')
          return (
            <div className="festival-demo__guest" key={guest}>
              <strong>{guest}</strong><p aria-live="polite">{message}</p>
              <div className="festival-demo__actions">
                {!owns && <button type="button" onClick={() => update(step(state, guest, 'reserve'))}>{da ? 'Reservér for' : 'Reserve for'} {guest}</button>}
                {owns && !state.confirmed && <button type="button" onClick={() => update(step(state, guest, 'confirm'))}>{da ? 'Bekræft køb' : 'Confirm purchase'}</button>}
                {state.owner && <button type="button" className="festival-demo__sub" aria-label={(da ? 'Hent kvittering som ' : 'Get receipt as ') + guest} onClick={() => update(step(state, guest, 'receipt'))}>{da ? 'Hent kvittering' : 'Get receipt'}</button>}
              </div>
            </div>
          )
        })}
      </div>
      <div className="festival-demo__trace" aria-live="polite" aria-atomic="true">
        <div className="festival-demo__request">
          <span className="festival-demo__status" data-refused={response.status >= 400 || undefined}>HTTP {response.status}</span>
          <code title={response.path}>{response.method} {response.path.replace(runId, '{runId}').replace(reservationId, '{reservationId}')}</code>
          {state.last && <small>X-Guest: {state.last.guest}</small>}
        </div>
        <samp>{JSON.stringify(response.body, null, 1).replace(/\n\s*/g, ' ')}</samp>
        {receiptShown && <strong className="festival-demo__ticket">{da ? 'Kvittering' : 'Receipt'} · {state.owner} · 1 × 350 DKK</strong>}
      </div>
      <footer><button type="button" className="festival-demo__reset" onClick={() => update(initial)}>{da ? 'Start forfra' : 'Start over'}</button></footer>
    </section>
  )
}
