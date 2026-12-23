export interface PinchingHand {
  id: string
  x: number
  y: number
  pinch: number
}

export interface HandGrabCallbacks {
  findAtomAt: (x: number, y: number) => number | null
  moveAtom: (atomId: number, x: number, y: number) => void
  grabAtom: (atomId: number) => void
  releaseAtom: (atomId: number) => void
}

interface HandState {
  pinching: boolean
  atomId: number | null
}

export class HandGrabController {
  private states = new Map<string, HandState>()

  update(hands: readonly PinchingHand[], callbacks: HandGrabCallbacks) {
    const visibleHands = new Set(hands.map((hand) => hand.id))
    for (const [id, state] of this.states) {
      if (!visibleHands.has(id)) {
        if (state.atomId !== null) callbacks.releaseAtom(state.atomId)
        this.states.delete(id)
      }
    }

    for (const hand of hands) {
      const state = this.states.get(hand.id) ?? { pinching: false, atomId: null }
      this.states.set(hand.id, state)
      const pinching = hand.pinch < 0.075

      if (state.atomId !== null) {
        callbacks.moveAtom(state.atomId, hand.x, hand.y)
        if (!pinching) {
          callbacks.releaseAtom(state.atomId)
          state.atomId = null
        }
      } else if (pinching && !state.pinching) {
        const atomId = callbacks.findAtomAt(hand.x, hand.y)
        if (atomId !== null) {
          callbacks.grabAtom(atomId)
          state.atomId = atomId
        }
      }

      state.pinching = pinching
    }
  }

  releaseAtom(atomId: number) {
    for (const state of this.states.values()) {
      if (state.atomId === atomId) {
        state.atomId = null
      }
    }
  }

  get grabbedAtomIds() {
    return new Set(
      [...this.states.values()]
        .map((state) => state.atomId)
        .filter((atomId): atomId is number => atomId !== null),
    )
  }

  clear() {
    this.states.clear()
  }
}
