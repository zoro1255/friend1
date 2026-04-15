import React from 'react';
import { auth } from '../firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { motion } from 'motion/react';

export default function Login() {
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const floatingTools = [
    { name: 'ChatGPT', x: '10%', y: '20%', delay: 0 },
    { name: 'Midjourney', x: '80%', y: '15%', delay: 1 },
    { name: 'Claude', x: '15%', y: '70%', delay: 2 },
    { name: 'Jasper', x: '75%', y: '80%', delay: 3 },
    { name: 'Descript', x: '50%', y: '10%', delay: 4 },
    { name: 'Luma AI', x: '85%', y: '60%', delay: 5 },
  ];

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center bg-[rgba(10,10,10,0.85)] backdrop-blur-[8px]">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Tagline Animation */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 0.4, y: 0 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center"
        >
          <h2 className="font-syne text-[clamp(40px,15vw,180px)] font-800 uppercase leading-[0.85] tracking-[-0.05em] text-white opacity-40 select-none">
            Find the right<br />
            <span className="italic font-400 text-accent">tool</span> for<br />
            anything
          </h2>
        </motion.div>

        {/* Floating Tool Names */}
        {floatingTools.map((tool, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: [0, 0.6, 0],
              scale: [0.8, 1.1, 0.8],
              y: [0, -40, 0]
            }}
            transition={{ 
              duration: 8, 
              repeat: Infinity, 
              delay: tool.delay,
              ease: "easeInOut"
            }}
            className="absolute font-mono text-[10px] uppercase tracking-widest text-white border border-white/20 px-3 py-1"
            style={{ left: tool.x, top: tool.y }}
          >
            {tool.name}
          </motion.div>
        ))}

        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-40 mix-blend-overlay"></div>
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.1) 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
      </div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="relative z-10 w-full max-w-md p-10 bg-black2 border border-border rounded-2xl shadow-[0_0_100px_rgba(0,0,0,0.5)] text-center"
      >
        <div className="flex justify-center mb-8">
          <div className="logo text-3xl">
            <span className="logo-dot"></span>
            ToolScout
          </div>
        </div>
        
        <h1 className="font-syne text-3xl font-bold text-white mb-4 uppercase tracking-tight">Access Directory</h1>
        <p className="text-white2 mb-10 italic font-light">Sign in to unlock 200+ curated AI tools and personalized recommendations.</p>
        
        <button 
          onClick={handleLogin}
          className="w-full flex items-center justify-center gap-4 bg-white text-black font-syne font-bold py-5 px-8 rounded-xl hover:bg-accent transition-all active:scale-[0.98] group"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
          <span className="uppercase tracking-wider">Continue with Google</span>
        </button>
        
        <div className="mt-10 pt-8 border-t border-border">
          <p className="text-[10px] text-white3 uppercase tracking-[0.2em] font-mono">Verified AI Tools • Real-time Updates • Community Reviews</p>
        </div>
      </motion.div>
    </div>
  );
}
