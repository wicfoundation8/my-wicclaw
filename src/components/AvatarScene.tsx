import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { VRMLoaderPlugin, VRM, VRMExpressionPresetName } from '@pixiv/three-vrm'
import type { AvatarState } from '../App'

interface AvatarSceneProps {
  state: AvatarState
}

// Viseme cycling for speaking state
const SPEAK_VISEMES: VRMExpressionPresetName[] = [
  VRMExpressionPresetName.Aa,
  VRMExpressionPresetName.Ih,
  VRMExpressionPresetName.Oh,
  VRMExpressionPresetName.Ou,
  VRMExpressionPresetName.Ee
]

export default function AvatarScene({ state }: AvatarSceneProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const vrmRef = useRef<VRM | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const rafRef = useRef<number>(0)
  const clockRef = useRef(new THREE.Clock())
  const stateRef = useRef<AvatarState>(state)
  const visemeIdxRef = useRef(0)
  const visemeTimerRef = useRef(0)
  const blinkTimerRef = useRef(0)
  const alertShakeRef = useRef(0)

  // Keep stateRef in sync without re-mounting
  useEffect(() => {
    stateRef.current = state

    // Reset viseme index when switching to speaking
    if (state === 'speaking') {
      visemeIdxRef.current = 0
      visemeTimerRef.current = 0
    }
  }, [state])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // ── Renderer ──────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true
    })
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setSize(canvas.clientWidth, canvas.clientHeight)
    renderer.setClearColor(0x000000, 0) // fully transparent bg
    renderer.outputColorSpace = THREE.SRGBColorSpace
    rendererRef.current = renderer

    // ── Scene ─────────────────────────────────────────────────
    const scene = new THREE.Scene()

    // ── Camera ────────────────────────────────────────────────
    const camera = new THREE.PerspectiveCamera(30, canvas.clientWidth / canvas.clientHeight, 0.1, 20)
    camera.position.set(0, 1.4, 3.5)
    camera.lookAt(0, 1.2, 0)

    // ── Lights ────────────────────────────────────────────────
    const ambientLight = new THREE.AmbientLight(0x88aaff, 1.2)
    scene.add(ambientLight)

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.8)
    dirLight.position.set(1, 3, 2)
    scene.add(dirLight)

    const rimLight = new THREE.DirectionalLight(0x00ffcc, 0.6)
    rimLight.position.set(-2, 1, -1)
    scene.add(rimLight)

    // ── Load VRM ──────────────────────────────────────────────
    const loader = new GLTFLoader()
    loader.register((parser) => new VRMLoaderPlugin(parser))

    const vrmPath = new URL('../assets/robot.vrm', import.meta.url).href

    loader.load(
      vrmPath,
      (gltf) => {
        const vrm: VRM = gltf.userData.vrm
        vrm.scene.position.set(0, 0, 0)
        // Rotate to face camera (VRM default is -Z forward)
        vrm.scene.rotation.y = Math.PI
        scene.add(vrm.scene)
        vrmRef.current = vrm
      },
      undefined,
      (err) => {
        console.error('[MY WICCLAW] VRM load error:', err)
      }
    )

    // ── Animation Loop ────────────────────────────────────────
    const SPEAK_INTERVAL = 0.125 // 8fps viseme cycling
    const BLINK_INTERVAL = 4.0   // blink every ~4s

    function animate(): void {
      rafRef.current = requestAnimationFrame(animate)
      const delta = clockRef.current.getDelta()
      const elapsed = clockRef.current.elapsedTime
      const vrm = vrmRef.current
      const currentState = stateRef.current

      if (vrm) {
        const expressionMgr = vrm.expressionManager

        // ── Idle: gentle float + blink ───────────────────────
        if (currentState === 'idle') {
          vrm.scene.position.y = Math.sin(elapsed * 0.8) * 0.015
          vrm.scene.rotation.y = Math.PI + Math.sin(elapsed * 0.3) * 0.04

          // Clear speaking visemes
          for (const v of SPEAK_VISEMES) expressionMgr?.setValue(v, 0)
          expressionMgr?.setValue(VRMExpressionPresetName.Angry, 0)
          expressionMgr?.setValue(VRMExpressionPresetName.Surprised, 0)
          expressionMgr?.setValue(VRMExpressionPresetName.Relaxed, 0)
        }

        // ── Thinking: head oscillate + relaxed eyes ──────────
        if (currentState === 'thinking') {
          vrm.scene.rotation.y = Math.PI + Math.sin(elapsed * 2.5) * 0.18
          vrm.scene.position.y = Math.sin(elapsed * 1.5) * 0.008

          for (const v of SPEAK_VISEMES) expressionMgr?.setValue(v, 0)
          expressionMgr?.setValue(VRMExpressionPresetName.Angry, 0)
          expressionMgr?.setValue(VRMExpressionPresetName.Surprised, 0)
          expressionMgr?.setValue(VRMExpressionPresetName.Relaxed, 0.5)
        }

        // ── Speaking: cycle visemes at 8fps ──────────────────
        if (currentState === 'speaking') {
          vrm.scene.position.y = Math.sin(elapsed * 1.2) * 0.01
          vrm.scene.rotation.y = Math.PI + Math.sin(elapsed * 0.4) * 0.05

          visemeTimerRef.current += delta
          if (visemeTimerRef.current >= SPEAK_INTERVAL) {
            visemeTimerRef.current = 0
            // Clear previous viseme
            for (const v of SPEAK_VISEMES) expressionMgr?.setValue(v, 0)
            // Set next viseme
            const nextViseme = SPEAK_VISEMES[visemeIdxRef.current % SPEAK_VISEMES.length]
            expressionMgr?.setValue(nextViseme, 0.75 + Math.random() * 0.2)
            visemeIdxRef.current++
          }

          expressionMgr?.setValue(VRMExpressionPresetName.Angry, 0)
          expressionMgr?.setValue(VRMExpressionPresetName.Surprised, 0)
        }

        // ── Alert: angry expression + shake ──────────────────
        if (currentState === 'alert') {
          alertShakeRef.current += delta
          vrm.scene.position.x = Math.sin(alertShakeRef.current * 18) * 0.025
          vrm.scene.position.y = 0

          for (const v of SPEAK_VISEMES) expressionMgr?.setValue(v, 0)
          expressionMgr?.setValue(VRMExpressionPresetName.Relaxed, 0)
          expressionMgr?.setValue(VRMExpressionPresetName.Angry, 0.9)
          expressionMgr?.setValue(VRMExpressionPresetName.Surprised, 0.4)
        } else {
          // Reset shake and X position when leaving alert
          alertShakeRef.current = 0
          if (currentState !== 'speaking') {
            vrm.scene.position.x = 0
          }
        }

        // ── Blink (all states) ────────────────────────────────
        blinkTimerRef.current += delta
        if (blinkTimerRef.current >= BLINK_INTERVAL) {
          blinkTimerRef.current = 0
          expressionMgr?.setValue(VRMExpressionPresetName.Blink, 1)
          setTimeout(() => {
            expressionMgr?.setValue(VRMExpressionPresetName.Blink, 0)
          }, 120)
        }

        vrm.update(delta)
      }

      renderer.render(scene, camera)
    }

    animate()

    // ── Handle resize ─────────────────────────────────────────
    const handleResize = (): void => {
      if (!canvas) return
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', handleResize)
      renderer.dispose()
      rendererRef.current = null
      vrmRef.current = null
    }
  }, []) // mount once

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  )
}
