import { start, type Camera } from '@forgesworn/qr/camera'

// Keep the preview across re-renders. Closing also cancels a pending grant.
let videoEl: HTMLVideoElement | null = null
let camera: Camera | undefined
let settle: (() => void) | undefined

export function stopQrScan(): void {
  camera?.stop()
  camera = undefined
  settle?.()
  settle = undefined
}

export function startQrScan(
  onText: (text: string) => boolean,
  opts: { stillWanted?: () => boolean; onCameraError?: () => void } = {},
): Promise<void> {
  stopQrScan()
  const video = videoEl ??= document.createElement('video')
  return new Promise<void>((resolve) => {
    settle = resolve
    camera = start(video, (text) => {
      if (text && onText(text)) stopQrScan()
    }, {
      maxSide: 800,
      onStream: () => {
        if (opts.stillWanted && !opts.stillWanted()) stopQrScan()
        else { settle = undefined; resolve() }
      },
      onError: () => {
        stopQrScan()
        opts.onCameraError?.()
      },
    })
    // WebViews may only play video once attached to the document.
    mountQrScanner()
  })
}

/** Moves the persistent `<video>` element into the current render's
 *  `.qr-scan-mount`, if a scan is live and the render drew one. */
export function mountQrScanner(): void {
  if (!camera || !videoEl) return
  const mount = document.querySelector('.qr-scan-mount')
  if (!mount) return
  if (videoEl.parentElement !== mount) mount.appendChild(videoEl)
}
