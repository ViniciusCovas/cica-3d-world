/**
 * Lightweight, allocation-free input layer shared by the keyboard handler,
 * the mobile joystick and the physics loop. It deliberately lives OUTSIDE of
 * React state: movement is read every animation frame, so we avoid re-renders
 * and keep a single mutable source of truth.
 *
 *   move.x  -> strafe  (-1 left .. +1 right)
 *   move.y  -> forward (-1 back .. +1 forward)
 *   jump    -> edge-triggered jump request (consume with consumeJump())
 *   interact-> edge-triggered interaction request (consume with consumeInteract())
 */

interface InputState {
  move: { x: number; y: number }
  run: boolean
  jump: boolean
  interact: boolean
}

export const input: InputState = {
  move: { x: 0, y: 0 },
  run: false,
  jump: false,
  interact: false,
}

// --- Keyboard ---------------------------------------------------------------

const keys = {
  forward: false,
  back: false,
  left: false,
  right: false,
}

function codeToAction(code: string): keyof typeof keys | 'run' | 'jump' | null {
  switch (code) {
    case 'KeyW':
    case 'ArrowUp':
      return 'forward'
    case 'KeyS':
    case 'ArrowDown':
      return 'back'
    case 'KeyA':
    case 'ArrowLeft':
      return 'left'
    case 'KeyD':
    case 'ArrowRight':
      return 'right'
    case 'ShiftLeft':
    case 'ShiftRight':
      return 'run'
    case 'Space':
      return 'jump'
    default:
      return null
  }
}

function syncKeyboardMove() {
  input.move.x = (keys.right ? 1 : 0) - (keys.left ? 1 : 0)
  input.move.y = (keys.forward ? 1 : 0) - (keys.back ? 1 : 0)
}

function onKeyDown(e: KeyboardEvent) {
  const action = codeToAction(e.code)
  if (!action) return
  if (action === 'run') {
    input.run = true
  } else if (action === 'jump') {
    input.jump = true
  } else {
    keys[action] = true
    syncKeyboardMove()
  }
  // Interact (E / Enter) — edge triggered.
  if (e.code === 'KeyE' || e.code === 'Enter') input.interact = true
}

function onKeyUp(e: KeyboardEvent) {
  const action = codeToAction(e.code)
  if (action === 'run') {
    input.run = false
  } else if (action && action !== 'jump') {
    keys[action] = false
    syncKeyboardMove()
  }
}

let installed = false

/** Attach global keyboard listeners. Returns a cleanup function. */
export function installKeyboard(): () => void {
  if (installed) return () => {}
  installed = true
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  return () => {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    installed = false
  }
}

// --- Joystick (mobile) ------------------------------------------------------

/** Set analog movement from the on-screen joystick. x/y in [-1, 1]. */
export function setJoystick(x: number, y: number) {
  input.move.x = x
  input.move.y = y
}

export function clearJoystick() {
  input.move.x = 0
  input.move.y = 0
}

export function requestJump() {
  input.jump = true
}

export function requestInteract() {
  input.interact = true
}

// --- Edge-trigger consumers -------------------------------------------------

/** Returns true exactly once per jump press, then resets. */
export function consumeJump(): boolean {
  if (input.jump) {
    input.jump = false
    return true
  }
  return false
}

/** Returns true exactly once per interact press, then resets. */
export function consumeInteract(): boolean {
  if (input.interact) {
    input.interact = false
    return true
  }
  return false
}
