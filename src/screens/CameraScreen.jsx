import { useEffect, useRef, useState } from 'react'
import { useCamera } from '../hooks/useCamera.js'
import { PhotosIcon, PinIcon } from '../components/Icons.jsx'
import { photoFromFile } from '../lib/image.js'
import { haptic } from '../lib/haptics.js'
import Logo from '../components/Logo.jsx'

const CAMERA_MESSAGES = {
  denied: {
    title: 'Camera is off',
    body: 'Allow camera access for this site in your phone settings, then try again.',
  },
  unavailable: {
    title: 'No camera found',
    body: 'This device has no camera we can use. Try on your phone.',
  },
  error: {
    title: 'Camera did not start',
    body: 'Another app may be using it. Close it and try again.',
  },
}

function locationLine(location) {
  if (location.status === 'ready') return `Location found, accurate to ${location.coords.accuracy} m`
  if (location.status === 'denied') return 'Location is off. Allow it in settings'
  if (location.status === 'unavailable') return 'This device cannot share location'
  return 'Still finding your location'
}

// adding: { title } while a photo is being added to a Pin only place (Places → card → Add a photo).
// Then the top bar names the place, and Pin only becomes a button that picks a photo from the phone.
export default function CameraScreen({ location, onOpenPlaces, placesCount = 0, onPhoto, onPin, adding, onCancelAdd }) {
  const { videoRef, status, retry, capture } = useCamera()
  const [toast, setToast] = useState(null)
  const [flash, setFlash] = useState(false)
  const toastTimer = useRef(null)

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const showToast = (next) => {
    setToast(next)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2500)
  }

  const handlePin = async () => {
    haptic('strong')
    if (location.status !== 'ready') {
      showToast({ title: 'Finding your location', body: locationLine(location) })
      return
    }
    await onPin()
    showToast({ title: 'Pinned', body: 'Add a photo or note later' })
  }

  const onShutter = async () => {
    if (status !== 'live') return
    haptic('strong')
    setFlash(true)
    setTimeout(() => setFlash(false), 180)
    const photo = await capture()
    if (photo) onPhoto(photo)
  }

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // so picking the same photo again still counts
    if (!file) return
    haptic('strong')
    try {
      const photo = await photoFromFile(file)
      if (photo) onPhoto(photo)
    } catch {
      showToast({ title: 'Could not open that photo', body: 'Try another one' })
    }
  }

  const message = CAMERA_MESSAGES[status]

  return (
    <main className="cam">
      {adding ? (
        <header className="cam__top">
          <h1 className="cam__adding">
            <span className="cam__adding-label">Adding a photo to</span>
            <span className="cam__adding-title">{adding.title}</span>
          </h1>
          <button type="button" className="icon-round" onClick={onCancelAdd} aria-label="Cancel adding a photo">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2"
              strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>
      ) : (
        <header className="cam__top">
          <h1 className="wordmark"><Logo height={21} /></h1>
          <button type="button" className="pill" onClick={onOpenPlaces}
            aria-label={`Open places, ${placesCount} saved`}>
            <span className="dot" aria-hidden="true" />{placesCount} {placesCount === 1 ? 'place' : 'places'}
          </button>
        </header>
      )}

      <div className={`viewfinder${message ? ' viewfinder--empty' : ''}`}>
        <video
          ref={videoRef}
          className="viewfinder__video"
          playsInline
          muted
          autoPlay
          aria-label="Live camera"
          hidden={status !== 'live'}
        />

        {message && (
          <div className="viewfinder__msg">
            <p className="viewfinder__title">{message.title}</p>
            <p className="viewfinder__body">{message.body}</p>
            <button type="button" className="btn-quiet" onClick={retry}>Try again</button>
          </div>
        )}

        {flash && <span className="viewfinder__flash" aria-hidden="true" />}

        {adding && !toast && (
          <p className="viewfinder__note">
            <PinIcon size={14} color="var(--accent)" withDot />Location stays the same
          </p>
        )}

        {toast && (
          <div className="toast" role="status">
            <span className="toast__icon" aria-hidden="true"><PinIcon size={15} color="#1A1A17" /></span>
            <div>
              <p className="toast__title">{toast.title}</p>
              <p className="toast__body">{toast.body}</p>
            </div>
          </div>
        )}
      </div>

      <div className="cam__controls">
        {adding ? (
          <label className="photos-btn">
            <input type="file" accept="image/*" className="sr-only" onChange={onFile}
              aria-label="Choose a photo from your phone" />
            <PhotosIcon size={24} color="#FFFFFF" />
            <span aria-hidden="true">Photos</span>
          </label>
        ) : (
          <button type="button" className="pin-btn" onClick={handlePin}
            aria-label="Pin only: save this location without a photo">
            <PinIcon size={26} color="#FFFFFF" withDot />
          </button>
        )}

        <button
          type="button"
          className="shutter"
          aria-label="Take photo"
          onClick={onShutter}
          disabled={status !== 'live'}
        >
          <span className="shutter__inner" />
        </button>
      </div>
    </main>
  )
}
