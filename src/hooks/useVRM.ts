import { useEffect, useRef, useState } from 'react'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { VRMLoaderPlugin, VRM } from '@pixiv/three-vrm'
import * as THREE from 'three'

interface UseVRMResult {
  vrm: VRM | null
  isLoaded: boolean
  error: string | null
}

/**
 * Loads a VRM model into the provided Three.js scene.
 * Returns the VRM instance when ready.
 */
export function useVRM(scene: THREE.Scene | null, vrmUrl: string): UseVRMResult {
  const [vrm, setVrm] = useState<VRM | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const loaderRef = useRef<GLTFLoader | null>(null)

  useEffect(() => {
    if (!scene) return

    const loader = new GLTFLoader()
    loader.register((parser) => new VRMLoaderPlugin(parser))
    loaderRef.current = loader

    let cancelled = false

    loader.load(
      vrmUrl,
      (gltf) => {
        if (cancelled) return
        const loadedVrm: VRM = gltf.userData.vrm
        loadedVrm.scene.rotation.y = Math.PI // face camera
        scene.add(loadedVrm.scene)
        setVrm(loadedVrm)
        setIsLoaded(true)
      },
      undefined,
      (err) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : String(err))
      }
    )

    return () => {
      cancelled = true
      // Remove VRM from scene on unmount
      if (vrm) {
        scene.remove(vrm.scene)
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, vrmUrl])

  return { vrm, isLoaded, error }
}
