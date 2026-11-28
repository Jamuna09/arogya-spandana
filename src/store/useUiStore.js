import { useEffect } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { TRANSLATIONS } from '../translations/index.js'

export const useUiStore = create(
  persist(
    (set) => ({
      menuOpen: false,
      language: 'en',
      toggleMenu: () => set((s) => ({ menuOpen: !s.menuOpen })),
      closeMenu: () => set({ menuOpen: false }),
      setLanguage: (language) =>
        set({ language: TRANSLATIONS[language] ? language : 'en' }),
    }),
    {
      name: 'arogya-spandhana-ui-v1',
      partialize: (state) => ({ language: state.language }),
    }
  )
)

export function useLanguageSync() {
  const language = useUiStore((s) => s.language)
  useEffect(() => {
    document.documentElement.lang = language || 'en'
  }, [language])
}
