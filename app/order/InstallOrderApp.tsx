'use client'

import { Download, MoreVertical, Share, Smartphone, SquarePlus, X } from 'lucide-react'
import { useEffect, useState } from 'react'

const INSTALL_STATE_KEY = 'medicalLineOrderAppInstalled'
const SESSION_DISMISS_KEY = 'medicalLineOrderAppPromptDismissed'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

function isRunningAsApp() {
  const navigatorWithStandalone = window.navigator as Navigator & { standalone?: boolean }
  return window.matchMedia('(display-mode: standalone)').matches || navigatorWithStandalone.standalone === true
}

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(window.navigator.userAgent)
    || window.matchMedia('(max-width: 900px) and (pointer: coarse)').matches
}

export default function InstallOrderApp() {
  const [visible, setVisible] = useState(false)
  const [showInstructions, setShowInstructions] = useState(false)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isIOS, setIsIOS] = useState(false)

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/order-sw.js', { scope: '/order' }).catch(() => undefined)
    }

    if (isRunningAsApp()) {
      window.localStorage.setItem(INSTALL_STATE_KEY, 'true')
      return
    }

    if (window.localStorage.getItem(INSTALL_STATE_KEY) === 'true' || !isMobileDevice()) return

    setIsIOS(/iPhone|iPad|iPod/i.test(window.navigator.userAgent))

    const revealPrompt = () => {
      if (window.sessionStorage.getItem(SESSION_DISMISS_KEY) !== 'true') setVisible(true)
    }

    const fallbackTimer = window.setTimeout(revealPrompt, 1400)

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as BeforeInstallPromptEvent)
      revealPrompt()
    }

    const handleAppInstalled = () => {
      window.localStorage.setItem(INSTALL_STATE_KEY, 'true')
      setVisible(false)
      setShowInstructions(false)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.clearTimeout(fallbackTimer)
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  function dismissForSession() {
    window.sessionStorage.setItem(SESSION_DISMISS_KEY, 'true')
    setVisible(false)
    setShowInstructions(false)
  }

  function markAsInstalled() {
    window.localStorage.setItem(INSTALL_STATE_KEY, 'true')
    setVisible(false)
    setShowInstructions(false)
  }

  async function startInstall() {
    if (!installPrompt) {
      setShowInstructions(true)
      return
    }

    try {
      await installPrompt.prompt()
      const choice = await installPrompt.userChoice
      setInstallPrompt(null)

      if (choice.outcome === 'accepted') {
        markAsInstalled()
      } else {
        dismissForSession()
      }
    } catch {
      setInstallPrompt(null)
      setShowInstructions(true)
    }
  }

  if (!visible) return null

  return (
    <>
      <aside className="ml-order-install" role="dialog" aria-label="შეკვეთების აპის ტელეფონში დამატება">
        <button className="ml-order-install-close" type="button" onClick={dismissForSession} aria-label="დახურვა">
          <X aria-hidden="true" size={18} />
        </button>
        <div className="ml-order-install-icon" aria-hidden="true">
          <Smartphone size={25} />
        </div>
        <div className="ml-order-install-copy">
          <strong>შეკვეთები ყოველთვის ხელთ გქონდეთ</strong>
          <span>დაამატეთ Medical Line ტელეფონში აპის სახით და შემდეგ პირდაპირ მენიუდან გახსენით.</span>
        </div>
        <button className="ml-order-install-action" type="button" onClick={startInstall}>
          <Download aria-hidden="true" size={17} />
          ტელეფონში დამატება
        </button>
      </aside>

      {showInstructions ? (
        <div className="ml-order-install-backdrop" role="presentation" onMouseDown={dismissForSession}>
          <section
            className="ml-order-install-guide"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ml-order-install-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="ml-order-install-close" type="button" onClick={dismissForSession} aria-label="დახურვა">
              <X aria-hidden="true" size={19} />
            </button>
            <div className="ml-order-install-guide-logo" aria-hidden="true">M</div>
            <h2 id="ml-order-install-title">დაამატეთ შეკვეთები მთავარ ეკრანზე</h2>
            <p>{isIOS ? 'Safari-ში ამას რამდენიმე წამი სჭირდება:' : 'ბრაუზერის მენიუდან ამას რამდენიმე წამი სჭირდება:'}</p>
            <ol>
              <li>
                <span>{isIOS ? <Share aria-hidden="true" size={20} /> : <MoreVertical aria-hidden="true" size={20} />}</span>
                დააჭირეთ <b>{isIOS ? 'გაზიარების' : 'ბრაუზერის მენიუს'}</b> ღილაკს
              </li>
              <li>
                <span><SquarePlus aria-hidden="true" size={20} /></span>
                აირჩიეთ <b>„მთავარ ეკრანზე დამატება“</b>
              </li>
              <li>
                <span className="ml-order-install-step-number">3</span>
                დაადასტურეთ ღილაკით <b>„დამატება“</b>
              </li>
            </ol>
            <div className="ml-order-install-guide-actions">
              <button className="ml-order-install-action" type="button" onClick={markAsInstalled}>დავამატე</button>
              <button className="ml-order-install-later" type="button" onClick={dismissForSession}>მოგვიანებით</button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  )
}
