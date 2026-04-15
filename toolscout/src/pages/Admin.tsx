import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { geminiService } from '../services/geminiService';
import { toolService } from '../services/toolService';
import { Tool } from '../types';
import { cn } from '../lib/utils';

const ADMIN_EMAIL = "aarsuhshete@gmail.com";

export default function Admin() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isScraping, setIsScraping] = useState(false);
  const [message, setMessage] = useState('');
  const [tools, setTools] = useState<Tool[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      if (u && u.email === ADMIN_EMAIL) {
        fetchTools();
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchTools = async () => {
    const allTools = await toolService.getAllTools();
    setTools(allTools);
  };

  const login = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const logout = () => signOut(auth);

  const handleScrape = async () => {
    if (!user || user.email !== ADMIN_EMAIL) return;
    
    setIsScraping(true);
    setMessage('Searching for AI tools on the internet...');
    
    try {
      const newTools = await geminiService.findAiTools();
      setMessage(`Found ${newTools.length} tools. Saving to database...`);
      
      let savedCount = 0;
      for (const toolData of newTools) {
        // Generate a numeric ID if not provided, or use a timestamp
        const toolToSave = {
          ...toolData,
          id: toolData.id || Date.now() + savedCount,
          rating: toolData.rating || 4.5,
          ratingCount: toolData.ratingCount || "0",
          stars: toolData.stars || "★★★★★",
          featured: toolData.featured || false,
          badges: toolData.badges || [{ label: "New", type: "new" }],
          priceClass: toolData.priceClass || "badge-free",
          price: toolData.price || "Free",
          tags: toolData.tags || [],
          match: toolData.match || toolData.name,
          icon: toolData.icon || "🤖"
        } as Tool;

        await toolService.addTool(toolToSave);
        savedCount++;
      }
      
      setMessage(`Successfully added ${savedCount} new tools!`);
      fetchTools();
    } catch (error) {
      console.error("Scrape failed:", error);
      setMessage('Failed to find or save tools.');
    } finally {
      setIsScraping(false);
    }
  };

  if (loading) return <div className="page active flex items-center justify-center">Loading...</div>;

  if (!user || user.email !== ADMIN_EMAIL) {
    return (
      <div className="page active flex flex-col items-center justify-center p-12">
        <h1 className="hero-headline mb-8">Admin Access</h1>
        <p className="hero-sub mb-8">Please login with the admin account to manage tools.</p>
        <button className="btn-primary" onClick={login}>Login with Google</button>
      </div>
    );
  }

  return (
    <div className="page active p-12 mt-20">
      <div className="flex justify-between items-center mb-12">
        <h1 className="hero-headline !text-4xl">Admin Panel</h1>
        <button className="btn-ghost" onClick={logout}>Logout</button>
      </div>

      <div className="bg-black2 border border-border p-8 mb-12">
        <h2 className="text-2xl font-syne font-bold mb-4">Tool Discovery</h2>
        <p className="text-white3 mb-6">Use Gemini to find the latest AI tools from the internet and add them to the directory.</p>
        
        <div className="flex items-center gap-4">
          <button 
            className={cn("btn-primary", isScraping && "opacity-50 cursor-not-allowed")}
            onClick={handleScrape}
            disabled={isScraping}
          >
            {isScraping ? 'Scraping...' : 'Find & Add AI Tools'}
          </button>
          {message && <span className="text-accent text-sm italic">{message}</span>}
        </div>
      </div>

      <h2 className="text-2xl font-syne font-bold mb-6">Current Database ({tools.length} tools)</h2>
      <div className="cat-list">
        {tools.map((tool, i) => (
          <div key={tool.id || i} className="cat-row">
            <span className="cat-row-num">{(i + 1).toString().padStart(2, '0')}</span>
            <span className="cat-row-icon">{tool.icon}</span>
            <span className="cat-row-name">{tool.name}</span>
            <span className="cat-row-desc">{tool.desc}</span>
            <span className="cat-row-count">{tool.catLabel}</span>
            <span className="cat-arrow">{tool.price}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
