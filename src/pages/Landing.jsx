import Navbar from '../components/Navbar.jsx'
import Hero from '../components/landing/Hero.jsx'
import HowItWorks from '../components/landing/HowItWorks.jsx'
import Roles from '../components/landing/Roles.jsx'
import Safety from '../components/landing/Safety.jsx'
import Footer from '../components/landing/Footer.jsx'
import { useLanguageSync } from '../store/useUiStore.js'

export default function Landing() {
  useLanguageSync()

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <Roles />
        <Safety />
      </main>
      <Footer />
    </>
  )
}
