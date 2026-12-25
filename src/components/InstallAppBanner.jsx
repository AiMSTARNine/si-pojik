import { useState, useEffect } from 'react'
import { Download, X, Share } from 'lucide-react'

const DISMISS_KEY = 'si-pojik-install-dismissed'

function isStandaloneMode() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

function isIosSafari() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const isIos = /iPad|iPhone|iPod/.test(ua)
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua)
  return isIos && isSafari
}

export default function InstallAppBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [showIosGuide, setShowIosGuide] = useState(false)
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1'
    } catch {
      return false
    }
  })

  const [standalone] = useState(isStandaloneMode)

  useEffect(() => {
    if (standalone) return

    const onBeforeInstall = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }

    const onAppInstalled = () => {
      setDeferredPrompt(null)
      setShowIosGuide(false)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onAppInstalled)
    }
  }, [standalone])

  const shouldShowIos = !standalone && !deferredPrompt && isIosSafari()

  const handleDismiss = () => {
    setDismissed(true)
    setShowIosGuide(false)
    try {
      sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      // Abaikan
    }
  }

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const choice = await deferredPrompt.userChoice
      if (choice?.outcome === 'accepted') {
        setDeferredPrompt(null)
      }
      return
    }
    if (shouldShowIos) {
      setShowIosGuide((v) => !v)
    }
  }

  if (standalone || dismissed || (!deferredPrompt && !shouldShowIos)) {
    return null
  }

  return (
    <div className="mb-4 rounded-2xl bg-gradient-to-r from-primary-900 to-primary-800 text-white p-3.5 shadow-md">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/icons/icon-192.png"
            alt="Si Pojik"
            className="w-10 h-10 rounded-xl flex-shrink-0 border border-white/20"
          />
          <div className="min-w-0">
            <p className="text-sm font-bold leading-tight truncate">
              Install Aplikasi Si Pojik
            </p>
            <p className="text-[11px] text-primary-100 leading-snug">
              Akses lebih cepat &amp; tampil penuh di layar HP
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={handleInstall}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-primary-900 text-xs font-bold hover:bg-primary-50 active:scale-95 transition cursor-pointer"
          >
            {shouldShowIos ? (
              <Share className="w-3.5 h-3.5" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            Install
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Tutup banner install"
            className="p-1.5 rounded-lg text-primary-200 hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showIosGuide && (
        <div className="mt-3 pt-2.5 border-t border-white/15 text-xs text-primary-100">
          Di Safari iOS: ketuk ikon <strong>Bagikan (Share)</strong> di bawah
          layar, lalu pilih <strong>Tambahkan ke Layar Utama</strong>.
        </div>
      )}
    </div>
  )
}
