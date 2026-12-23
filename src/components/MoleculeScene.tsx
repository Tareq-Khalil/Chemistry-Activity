import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float } from '@react-three/drei'
import { useRef } from 'react'
import type { Group } from 'three'

function Atom({ position, color, size = .18 }: { position:[number,number,number]; color:string; size?:number }) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[size, 32, 32]} />
      <meshStandardMaterial color={color} roughness={.24} metalness={.18} />
    </mesh>
  )
}

function Water() {
  const group = useRef<Group>(null)
  useFrame((state) => {
    if (group.current) group.current.rotation.y = state.clock.elapsedTime * .12
  })
  return (
    <group ref={group} rotation={[.1, -.2, -.12]}>
      <Atom position={[0,0,0]} color="#ef6a5b" size={.32} />
      <Atom position={[-.55,.38,0]} color="#edf3f8" size={.23} />
      <Atom position={[.55,.38,0]} color="#edf3f8" size={.23} />
      <mesh position={[-.28,.19,0]} rotation={[0,0,-.55]}><cylinderGeometry args={[.025,.025,.62,16]} /><meshStandardMaterial color="#c8d0dc" /></mesh>
      <mesh position={[.28,.19,0]} rotation={[0,0,.55]}><cylinderGeometry args={[.025,.025,.62,16]} /><meshStandardMaterial color="#c8d0dc" /></mesh>
    </group>
  )
}

export function MoleculeScene({ compact=false }: { compact?:boolean }) {
  return (
    <div className={compact ? 'molecule-canvas compact' : 'molecule-canvas'}>
      <Canvas camera={{ position:[0,0,3], fov:38 }} dpr={[1,1.5]} gl={{ antialias:true, alpha:true }}>
        <ambientLight intensity={1.4} />
        <directionalLight position={[3,4,5]} intensity={2} />
        <Float speed={1.2} rotationIntensity={.12} floatIntensity={.25}>
          <Water />
        </Float>
        <Environment preset="city" />
      </Canvas>
    </div>
  )
}
