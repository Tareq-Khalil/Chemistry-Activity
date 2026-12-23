import { describe, expect, it, vi } from 'vitest'
import { HandGrabController } from './HandGrabController'

describe('HandGrabController', () => {
  it('does not acquire or move atoms while a hand is open', () => {
    const controller = new HandGrabController()
    const findAtomAt = vi.fn(() => 4)
    const moveAtom = vi.fn()
    const grabAtom = vi.fn()

    controller.update([{ id: 'Left', x: 0.5, y: 0.5, pinch: 0.2 }], {
      findAtomAt,
      moveAtom,
      grabAtom,
      releaseAtom: vi.fn(),
    })

    expect(findAtomAt).not.toHaveBeenCalled()
    expect(moveAtom).not.toHaveBeenCalled()
    expect(grabAtom).not.toHaveBeenCalled()
  })

  it('grabs on pinch and releases as soon as the hand opens', () => {
    const controller = new HandGrabController()
    const grabAtom = vi.fn()
    const releaseAtom = vi.fn()
    const callbacks = {
      findAtomAt: vi.fn(() => 2),
      moveAtom: vi.fn(),
      grabAtom,
      releaseAtom,
    }

    controller.update([{ id: 'Right', x: 0.2, y: 0.4, pinch: 0.04 }], callbacks)
    controller.update([{ id: 'Right', x: 0.3, y: 0.5, pinch: 0.2 }], callbacks)

    expect(grabAtom).toHaveBeenCalledOnce()
    expect(callbacks.moveAtom).toHaveBeenCalledWith(2, 0.3, 0.5)
    expect(releaseAtom).toHaveBeenCalledWith(2)
    expect(controller.grabbedAtomIds.size).toBe(0)
  })

  it('lets two hands hold different atoms at the same time', () => {
    const controller = new HandGrabController()
    const available = new Set([1, 2])
    const grabbed: number[] = []
    controller.update([
      { id: 'Left', x: 0.5, y: 0.4, pinch: 0.04 },
      { id: 'Right', x: 0.5, y: 0.4, pinch: 0.04 },
    ], {
      findAtomAt: () => available.values().next().value ?? null,
      moveAtom: vi.fn(),
      grabAtom: (id) => { available.delete(id); grabbed.push(id) },
      releaseAtom: (id) => { available.add(id) },
    })

    expect(grabbed).toEqual([1, 2])
    expect(controller.grabbedAtomIds).toEqual(new Set([1, 2]))
  })
})
