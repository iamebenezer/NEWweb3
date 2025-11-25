import Scene from './components/canvas/Scene';
import Navbar from './components/ui/Navbar';
import Hero from './components/ui/Hero';
import Features from './components/ui/Features';
import Roadmap from './components/ui/Roadmap';
import Footer from './components/ui/Footer';
import Terminal from './components/ui/Terminal';
import Analytics from './components/ui/Analytics';

function App() {
  return (
    <div className="bg-[#030303] text-white min-h-screen selection:bg-cyber-primary selection:text-black">
      <Navbar />
      
      <main>
        {/* Hero Section with 3D Background */}
        <div className="relative h-screen w-full">
          <Scene />
          <Hero />
        </div>

        {/* Content Sections */}
        <Terminal />
        <Analytics />
        <Features />
        <Roadmap />
      </main>

      <Footer />
    </div>
  );
}

export default App;