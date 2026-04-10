import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { VRMLoaderPlugin, VRM, VRMExpressionPresetName } from '@pixiv/three-vrm'
import type { AvatarState } from '../App'

interface Props {
  state: AvatarState
}

const SPEAK_VISEMES: VRMExpressionPresetName[] = [
  VRMExpressionPresetName.Aa,
  VRMExpressionPresetName.Ih,
  VRMExpressionPresetName.Oh,
  VRMExpressionPresetName.Ou,
  VRMExpressionPresetName.Ee,
]

export default function AvatarEmbed({ state }: Props): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef<AvatarState>(state)
  const vrmRef = useRef<VRM | null>(null)
  const rafRef = useRef<number>(0)
  const clockRef = useRef(new THREE.Clock())
  const visemeIdxRef = useRef(0)
  const visemeTimerRef = useRef(0)
  const blinkTimerRef = useRef(0)
  const alertShakeRef = useRef(0)

  useEffect(() => {
    stateRef.current = state
    if (state === 'speaking') {
      visemeIdxRef.current = 0
      visemeTimerRef.current = 0
    }
  }, [state])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(canvas.clientWidth, canvas.clientHeight)
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, canvas.clientWidth / canvas.clientHeight, 0.1, 20)
    camera.position.set(0, 1.4, 3.5)
    camera.lookAt(0, 1.2, 0)

    scene.add(new THREE.AmbientLight(0x88aaff, 1.4))
    const dir = new THREE.DirectionalLight(0xffffff, 2.0)
    dir.position.set(1, 3, 2)
    scene.add(dir)
    const rim = new THREE.DirectionalLight(0x00ffcc, 0.8)
    rim.position.set(-2, 1, -1)
    scene.add(rim)

    const loader = new GLTFLoader()
    loader.register((p) => new VRMLoaderPlugin(p))
    loader.load(
      '/robot.vrm',
      (gltf) => {
        const vrm: VRM = gltf.userData.vrm
        vrm.scene.rotation.y = Math.PI
        scene.add(vrm.scene)
        vrmRef.current = vrm
      },
      undefined,
      (err) => console.error('[AvatarEmbed] VRM load error:', err)
    )

    const SPEAK_INTERVAL = 0.125
    const BLINK_INTERVAL = 3.5

    function animate(): void {
      rafRef.current = requestAnimationFrame(animate)
      const delta = clockRef.current.getDelta()
      const elapsed = clockRef.current.elapsedTime
      const vrm = vrmRef.current
      const s = stateRef.current

      if (vrm) {
        const em = vrm.expressionManager

        if (s === 'idle') {
          vrm.scene.position.y = Math.sin(elapsed * 0.8) * 0.015
          vrm.scene.rotation.y = Math.PI + Math.sin(elapsed * 0.3) * 0.04
          for (const v of SPEAK_VISEMES) em?.setValue(v, 0)
          em?.setValue(VRMExpressionPresetName.Angry, 0)
          em?.setValue(VRMExpressionPresetName.Relaxed, 0)
        }

        if (s === 'thinking') {
          vrm.scene.rotation.y = Math.PI + Math.sin(elapsed * 2.5) * 0.18
          vrm.scene.position.y = Math.sin(elapsed * 1.5) * 0.008
          for (const v of SPEAK_VISEMES) em?.setValue(v, 0)
          em?.setValue(VRMExpressionPresetName.Angry, 0)
          em?.setValue(VRMExpressionPresetName.Relaxed, 0.5)
        }

        if (s === 'speaking') {
          vrm.scene.position.y = Math.sin(elapsed * 1.2) * 0.01
          vrm.scene.rotation.y = Math.PI + Math.sin(elapsed * 0.4) * 0.05
          visemeTimerRef.current += delta
          if (visemeTimerRef.current >= SPEAK_INTERVAL) {
            visemeTimerRef.current = 0
            for (const v of SPEAK_VISEMES) em?.setValue(v, 0)
            em?.setValue(SPEAK_VISEMES[visemeIdxRef.current % SPEAK_VISEMES.length], 0.75 + Math.random() * 0.2)
            visemeIdxRef.current++
          }
          em?.setValue(VRMExpressionPresetName.Angry, 0)
        }

        if (s === 'alert') {
          alertShakeRef.current += delta
          vrm.scene.position.x = Math.sin(alertShakeRef.current * 18) * 0.025
          vrm.scene.position.y = 0
          for (const v of SPEAK_VISEMES) em?.setValue(v, 0)
          em?.setValue(VRMExpressionPresetName.Relaxed, 0)
          em?.setValue(VRMExpressionPresetName.Angry, 0.9)
          em?.setValue(VRMExpressionPresetName.Surprised, 0.4)
        } else {
          alertShakeRef.current = 0
          if (s !== 'speaking') vrm.scene.position.x = 0
          em?.setValue(VRMExpressionPresetName.Surprised, 0)
        }

        // Blink
        blinkTimerRef.current += delta
        if (blinkTimerRef.current >= BLINK_INTERVAL) {
          blinkTimerRef.current = 0
          em?.setValue(VRMExpressionPresetName.Blink, 1)
          setTimeout(() => em?.setValue(VRMExpressionPresetName.Blink, 0), 120)
        }

        vrm.update(delta)
      }

      renderer.render(scene, camera)
    }
    animate()

    const onResize = (): void => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
    }
  }, [])

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
}
