import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/**
 * Controller-driven navigation for the PS5 web-app shell.
 *
 * The PS5 web-app view has no pointer: the DualSense arrives as keyboard
 * events (Cross = Enter, Circle = Escape, D-pad = arrows, Triangle = F1,
 * Square = F2). We use those to move a visible focus ring around every
 * interactive element, exactly like a native 10-foot UI.
 */

const CANDIDATE_SELECTOR =
  'a[href], button, input:not([type="hidden"]), select, textarea, [data-focusable]'

const FOCUS_CLASS = 'nav-focused'

const KEY = {
  LEFT: 37,
  UP: 38,
  RIGHT: 39,
  DOWN: 40,
  ENTER: 13,
  ESC: 27,
  BACKSPACE: 8,
  WEBKIT_BACK: 461,
  SPACE: 32,
  TRIANGLE: 112,
  SQUARE: 113,
}

type Direction = 'left' | 'right' | 'up' | 'down'

const savedFocus = new Map<string, string>()
let currentEl: HTMLElement | null = null
let lastMoveAt = 0

function isTextInput(el: HTMLElement): boolean {
  if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true
  if (el.tagName === 'INPUT') {
    const type = (el as HTMLInputElement).type
    return type !== 'checkbox' && type !== 'radio'
  }
  return false
}

function isVisible(el: HTMLElement): boolean {
  if (!el.isConnected) return false
  const style = window.getComputedStyle(el)
  if (style.display === 'none' || style.visibility === 'hidden') return false
  const rect = el.getBoundingClientRect()
  return rect.width >= 2 && rect.height >= 2
}

function candidateList(): HTMLElement[] {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>(CANDIDATE_SELECTOR))
  const out: HTMLElement[] = []
  for (const el of nodes) {
    if (el.closest('[data-nav-ignore]')) continue
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') continue
    if (!isVisible(el)) continue
    out.push(el)
  }
  return out
}

function setCurrent(el: HTMLElement, revealIt: boolean) {
  if (currentEl && currentEl !== el) currentEl.classList.remove(FOCUS_CLASS)
  currentEl = el
  el.classList.add(FOCUS_CLASS)
  try {
    el.focus({ preventScroll: true })
  } catch {
    /* ignore */
  }
  if (el.tagName === 'A') {
    const href = el.getAttribute('href')
    if (href) savedFocus.set(routeKey(), href)
  }
  if (revealIt) reveal(el)
}

let locationKey = '/'

function routeKey(): string {
  return locationKey
}

function appScroller(): HTMLElement | null {
  return document.getElementById('app-scroll')
}

function reveal(el: HTMLElement) {
  el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  // Add breathing room inside every scroll container the element lives in
  // (rows, the page, and the detail overlay's info column).
  let p: HTMLElement | null = el.parentElement
  while (p) {
    const style = getComputedStyle(p)
    const vy = /(auto|scroll)/.test(style.overflowY)
    const hx = /(auto|scroll)/.test(style.overflowX)
    if (vy || hx) {
      const sr = p.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      if (vy && p.scrollHeight > p.clientHeight + 2) {
        const topSafe = sr.top + 26
        const bottomSafe = sr.bottom - (p.id === 'app-scroll' ? 96 : 76)
        if (r.top < topSafe) p.scrollTop += r.top - topSafe
        else if (r.bottom > bottomSafe) p.scrollTop += r.bottom - bottomSafe
      }
      if (hx && p.scrollWidth > p.clientWidth + 2) {
        const leftSafe = sr.left + 28
        const rightSafe = sr.right - 28
        if (r.left < leftSafe) p.scrollLeft += r.left - leftSafe
        else if (r.right > rightSafe) p.scrollLeft += r.right - rightSafe
      }
    }
    p = p.parentElement
  }
}

function defaultTarget(list: HTMLElement[]): HTMLElement | null {
  if (!list.length) return null
  const savedHref = savedFocus.get(routeKey())
  if (savedHref) {
    const restored = list.find(
      (el) => el.tagName === 'A' && el.getAttribute('href') === savedHref,
    )
    if (restored) return restored
  }
  const auto = list.filter((el) => el.hasAttribute('data-autofocus'))
  if (auto.length) return auto[0]

  const main = document.querySelector('main')
  const inMain = main ? list.filter((el) => main.contains(el)) : []
  const nonField = inMain.filter((el) => !isTextInput(el))
  if (nonField.length) return nonField[0]
  if (inMain.length) return inMain[0]
  return list[0]
}

function focusDefault() {
  setCurrentSafe(defaultTarget(candidateList()))
}

function setCurrentSafe(el: HTMLElement | null) {
  if (el) setCurrent(el, true)
}

function move(dir: Direction) {
  const cur = currentEl && currentEl.isConnected ? currentEl : null
  if (!cur) {
    focusDefault()
    return
  }
  const rect = cur.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const list = candidateList()

  let best: HTMLElement | null = null
  let bestScore = Infinity

  for (const el of list) {
    if (el === cur) continue
    if (el.contains(cur) || cur.contains(el)) continue
    const r = el.getBoundingClientRect()
    const ex = r.left + r.width / 2
    const ey = r.top + r.height / 2

    let primary = 0
    let cross = 0
    let overlap = false

    if (dir === 'left') {
      if (ex >= cx - 2) continue
      primary = cx - ex
      cross = Math.abs(ey - cy)
      overlap =
        Math.min(r.bottom, rect.bottom) - Math.max(r.top, rect.top) >
        Math.min(r.height, rect.height) * 0.4
    } else if (dir === 'right') {
      if (ex <= cx + 2) continue
      primary = ex - cx
      cross = Math.abs(ey - cy)
      overlap =
        Math.min(r.bottom, rect.bottom) - Math.max(r.top, rect.top) >
        Math.min(r.height, rect.height) * 0.4
    } else if (dir === 'up') {
      if (ey >= cy - 2) continue
      primary = cy - ey
      cross = Math.abs(ex - cx)
      overlap =
        Math.min(r.right, rect.right) - Math.max(r.left, rect.left) >
        Math.min(r.width, rect.width) * 0.4
    } else {
      if (ey <= cy + 2) continue
      primary = ey - cy
      cross = Math.abs(ex - cx)
      overlap =
        Math.min(r.right, rect.right) - Math.max(r.left, rect.left) >
        Math.min(r.width, rect.width) * 0.4
    }

    const score = primary + cross * (overlap ? 0.3 : 2.4)
    if (score < bestScore) {
      bestScore = score
      best = el
    }
  }

  if (best) setCurrent(best, true)
}

function goBack(navigate: ReturnType<typeof useNavigate>) {
  const state = window.history.state as { idx?: number } | null
  if (state && typeof state.idx === 'number' && state.idx > 0) {
    navigate(-1)
  } else {
    navigate('/')
  }
}

export function SpatialNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const navigateRef = useRef(navigate)
  navigateRef.current = navigate
  const pendingSearch = useRef(false)

  locationKey = location.pathname + location.search

  // Reset focus on page changes (not on query/filter tweaks).
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (pendingSearch.current) {
        pendingSearch.current = false
        const input = document.querySelector<HTMLInputElement>('input[type="search"]')
        if (input && isVisible(input)) {
          setCurrent(input, true)
          return
        }
      }
      focusDefault()
    }, 60)
    return () => window.clearTimeout(timer)
  }, [location.pathname])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const target = e.target as HTMLElement | null
      const inField = !!target && isTextInput(target)

      const codes: Record<number, Direction | undefined> = {
        [KEY.LEFT]: 'left',
        [KEY.UP]: 'up',
        [KEY.RIGHT]: 'right',
        [KEY.DOWN]: 'down',
      }

      const dir = codes[e.keyCode]
      if (dir) {
        e.preventDefault()
        if (e.repeat) {
          const now = performance.now()
          if (now - lastMoveAt < 90) return
          lastMoveAt = now
        } else {
          lastMoveAt = performance.now()
        }
        move(dir)
        return
      }

      if (e.keyCode === KEY.ENTER) {
        e.preventDefault()
        if (e.repeat) return
        if (inField && target) {
          const form = target.closest('form')
          if (form) {
            if (typeof form.requestSubmit === 'function') form.requestSubmit()
            else form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
          } else {
            target.blur()
          }
          return
        }
        const active = document.activeElement as HTMLElement | null
        const el =
          currentEl && currentEl.isConnected
            ? currentEl
            : active && active !== document.body
              ? active
              : null
        if (!el) {
          focusDefault()
          return
        }
        el.click()
        return
      }

      if (
        e.keyCode === KEY.ESC ||
        ((e.keyCode === KEY.BACKSPACE || e.keyCode === KEY.WEBKIT_BACK) && !inField)
      ) {
        e.preventDefault()
        if (inField && target) {
          target.blur()
          return
        }
        goBack(navigateRef.current)
        return
      }

      if (e.keyCode === KEY.TRIANGLE) {
        e.preventDefault()
        const input = document.querySelector<HTMLInputElement>('input[type="search"]')
        if (input && isVisible(input)) {
          setCurrent(input, true)
        } else {
          pendingSearch.current = true
          navigateRef.current('/games')
        }
        return
      }

      if (e.keyCode === KEY.SQUARE) {
        e.preventDefault()
        const scroller = appScroller()
        if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' })
        else window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }

      if (e.keyCode === KEY.SPACE && !inField) {
        // Space on a button behaves like Enter; let the page scroll otherwise.
        const active = document.activeElement as HTMLElement | null
        const el = currentEl && currentEl.isConnected ? currentEl : active
        if (el && el.tagName === 'BUTTON') {
          e.preventDefault()
          el.click()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div data-nav-ignore className="tv-hints">
      <span>
        <i className="tv-glyph tv-glyph--dpad" />
        <b>Move</b>
      </span>
      <span>
        <i className="tv-glyph tv-glyph--cross">✕</i>
        <b>Open</b>
      </span>
      <span>
        <i className="tv-glyph tv-glyph--circle">○</i>
        <b>Back</b>
      </span>
      <span>
        <i className="tv-glyph tv-glyph--triangle">△</i>
        <b>Search</b>
      </span>
      <span>
        <i className="tv-glyph tv-glyph--square">□</i>
        <b>Top</b>
      </span>
    </div>
  )
}
