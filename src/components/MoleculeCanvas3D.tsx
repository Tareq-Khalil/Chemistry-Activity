import { forwardRef, useImperativeHandle, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, OrbitControls } from '@react-three/drei'
import { Quaternion, Vector3 as ThreeVector3 } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { MoleculeStructure } from '../data/moleculeStructures'
import { getElementColor, getElementRadius } from '../lib/chemistryUtils'

export interface MoleculeCanvas3DHandle {
  zoomIn: () => void
  zoomOut: () => void
  reset: () => void
}

interface MoleculeCanvas3DProps {
  structure: MoleculeStructure
  autoRotate?: boolean
  highlightIndex?: number | null
}

function toPosition(vector: ThreeVector3): [number, number, number] {
  return [vector.x, vector.y, vector.z]
}

export const MoleculeCanvas3D = forwardRef<MoleculeCanvas3DHandle, MoleculeCanvas3DProps>(
  function MoleculeCanvas3D({ structure, autoRotate = false, highlightIndex = null }, ref) {
    const controlsRef = useRef<OrbitControlsImpl | null>(null)

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        const ctrl = controlsRef.current
        if (!ctrl) return
        const dir = ctrl.object.position.clone().sub(ctrl.target)
        const nextDist = Math.max(1.8, dir.length() * 0.82)
        ctrl.object.position.copy(ctrl.target).add(dir.normalize().multiplyScalar(nextDist))
        ctrl.update()
      },
      zoomOut: () => {
        const ctrl = controlsRef.current
        if (!ctrl) return
        const dir = ctrl.object.position.clone().sub(ctrl.target)
        const nextDist = Math.min(6.2, dir.length() * 1.22)
        ctrl.object.position.copy(ctrl.target).add(dir.normalize().multiplyScalar(nextDist))
        ctrl.update()
      },
      reset: () => {
        const ctrl = controlsRef.current
        if (!ctrl) return
        ctrl.object.position.set(0, 0, 3.4)
        ctrl.target.set(0, 0, 0)
        ctrl.update()
      },
    }))

    const atoms = structure.atoms.length > 0
      ? structure.atoms
      : [{ element: 'C', position: [0, 0, 0] as const }]

    const center = atoms
      .reduce((sum, atom) => sum.add(new ThreeVector3(...atom.position)), new ThreeVector3())
      .multiplyScalar(1 / atoms.length)

    const extent = Math.max(
      ...atoms.map((atom) => new ThreeVector3(...atom.position).distanceTo(center)),
    )
    const scale = atoms.length === 1 ? 1 : 1.25 / (extent || 1)
    const positions = atoms.map((atom) =>
      new ThreeVector3(...atom.position).sub(center).multiplyScalar(scale),
    )

    return (
      <Canvas camera={{ position: [0, 0, 3.4], fov: 38 }} dpr={[1, 1.5]}>
        <ambientLight intensity={1.45} />
        <directionalLight position={[3, 4, 5]} intensity={2.1} />
        {structure.bonds.map((bond, index) => {
          const start = positions[bond.from]
          const end = positions[bond.to]
          if (!start || !end) return null
          const direction = end.clone().sub(start)
          const length = direction.length()
          if (length < 0.001) return null
          const orientation = new Quaternion().setFromUnitVectors(
            new ThreeVector3(0, 1, 0),
            direction.clone().normalize(),
          )
          const midpoint = start.clone().add(end).multiplyScalar(0.5)
          const perpendicular = new ThreeVector3().crossVectors(direction, new ThreeVector3(0, 0, 1))
          if (perpendicular.lengthSq() < 0.001) perpendicular.set(1, 0, 0)
          perpendicular.normalize()
          const strandCount = bond.order === 1 ? 1 : bond.order === 3 ? 3 : 2
          return Array.from({ length: strandCount }, (_, strand) => {
            const offset = (strand - (strandCount - 1) / 2) * 0.09
            const position = midpoint.clone().addScaledVector(perpendicular, offset)
            return (
              <mesh key={`${index}-${strand}`} position={toPosition(position)} quaternion={orientation}>
                <cylinderGeometry args={[0.027, 0.027, length, 10]} />
                <meshStandardMaterial color="#a9bccb" roughness={0.35} />
              </mesh>
            )
          })
        })}
        {positions.map((position, index) => {
          const element = atoms[index].element
          const isHighlighted = highlightIndex === index
          const radius = getElementRadius(element) * (isHighlighted ? 1.22 : 1)
          return (
            <mesh key={index} position={toPosition(position)}>
              <sphereGeometry args={[radius, 24, 24]} />
              <meshStandardMaterial
                color={getElementColor(element)}
                emissive={isHighlighted ? '#38bdf8' : '#000000'}
                emissiveIntensity={isHighlighted ? 0.45 : 0}
                roughness={0.28}
                metalness={0.14}
              />
            </mesh>
          )
        })}
        <Environment preset="city" />
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan={false}
          autoRotate={autoRotate}
          autoRotateSpeed={2.2}
          minDistance={1.8}
          maxDistance={6.2}
        />
      </Canvas>
    )
  },
)
