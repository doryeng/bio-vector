import React, { useState, useEffect } from 'react';
import { 
  Search, ShieldCheck, Truck, Globe, Zap, Info, AlertCircle, Database, Layers, Activity, Fingerprint, FileSearch, Languages
} from 'lucide-react';
// import { createClient } from '@supabase/supabase-js'; 
// (실제 프로젝트에서는 위 supabase client 주석을 해제하고 연동합니다)

// --- 다국어 번역 데이터 ---
const TRANSLATIONS = {
  ko: {
    hero: "원하는 효능을 말해보세요.\nAI가 분자 구조로 답변합니다.",
    placeholder: "예: 민감한 피부를 위한 저자극 수분 보습 성분",
    matchBtn: "AI 매칭", score: "유사도", regStatus: "규제 상태", order: "샘플 주문",
    analysis: "AI 벡터 분석 엔진", insights: "글로벌 규제 인사이트", trad: "전통적인 소싱", aiSol: "AI 솔루션",
    days: "일", hours: "시간 이내", langName: "한국어",
    expertInsight: "\"Expert Insight: 선택하신 국가의 최신 규제 데이터를 기준으로 AI가 금지/제한 성분을 사전 필터링했습니다.\"",
    secNotice: "AlgoShield Secured: 클라이언트 로직 은폐"
  },
  en: {
    hero: "Describe your needs.\nAI responds with molecular structures.",
    placeholder: "Ex: Gentle moisturizing ingredients for sensitive skin",
    matchBtn: "AI Matching", score: "Similarity", regStatus: "Reg Status", order: "Order Sample",
    analysis: "AI Vector Engine", insights: "Global Reg Insights", trad: "Traditional", aiSol: "AI Solution",
    days: "Days", hours: "Hours", langName: "English",
    expertInsight: "\"Expert Insight: The AI has pre-filtered banned/restricted ingredients based on the latest regulatory data of the selected country.\"",
    secNotice: "AlgoShield Secured: Logic Obfuscated"
  },
  ja: { hero: "欲しい効能を教えてください。\nAIが分子構造で回答します。", placeholder: "例：敏感肌用の低刺激保湿成分", matchBtn: "AIマッチング", score: "類似度", regStatus: "規制", order: "サンプル注文", analysis: "AI分析エンジン", insights: "規制インサイト", trad: "従来", aiSol: "AIソリューション", days: "日", hours: "時間", langName: "日本語", expertInsight: "\"Expert Insight: 選択された国の最新規制データに基づき、AIが事前にフィルタリングしました。\"", secNotice: "AlgoShield Secured" },
  fr: { hero: "Décrivez vos besoins.\nL'IA répond par des structures.", placeholder: "Ex: Ingrédients hydratants doux", matchBtn: "Matching IA", score: "Similitude", regStatus: "Réglementation", order: "Commander", analysis: "Moteur IA", insights: "Aperçu Global", trad: "Traditionnel", aiSol: "Solution IA", days: "Jours", hours: "Heures", langName: "Français", expertInsight: "L'IA a pré-filtré les ingrédients.", secNotice: "AlgoShield Secured" },
  de: { hero: "Beschreiben Sie Ihre Bedürfnisse.\nKI antwortet mit Strukturen.", placeholder: "Ex: Sanfte feuchtigkeitsspendende", matchBtn: "KI-Matching", score: "Ähnlichkeit", regStatus: "Status", order: "Bestellen", analysis: "KI-Engine", insights: "Einblicke", trad: "Traditionell", aiSol: "KI-Lösung", days: "Tage", hours: "Stunden", langName: "Deutsch", expertInsight: "KI hat Zutaten vorgefiltert.", secNotice: "AlgoShield Secured" },
  es: { hero: "Describa sus necesidades.\nLa IA responde con estructuras.", placeholder: "Ej: Ingredientes hidratantes", matchBtn: "Matching IA", score: "Similitud", regStatus: "Estado", order: "Pedir", analysis: "Motor IA", insights: "Perspectivas", trad: "Tradicional", aiSol: "Solución IA", days: "Días", hours: "Horas", langName: "Español", expertInsight: "La IA ha prefiltrado ingredientes.", secNotice: "AlgoShield Secured" },
  it: { hero: "Descrivi le tue esigenze.\nL'IA risponde con strutture.", placeholder: "Es: Ingredienti idratanti", matchBtn: "Matching IA", score: "Similarità", regStatus: "Stato", order: "Ordina", analysis: "Motore IA", insights: "Approfondimenti", trad: "Tradizionale", aiSol: "Soluzione IA", days: "Giorni", hours: "Ore", langName: "Italiano", expertInsight: "L'IA ha pre-filtrato gli ingredienti.", secNotice: "AlgoShield Secured" }
};

// Supabase Configuration
// const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
// const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
// const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function App() {
  const [lang, setLang] = useState("ko");
  const [query, setQuery] = useState("");
  const [targetCountry, setTargetCountry] = useState("US");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState([]);
  const [seedTracker, setSeedTracker] = useState("");
  const t = TRANSLATIONS[lang];

  // Client Fingerprint 생성 로직 (Behavioral Fingerprinting 시뮬레이션)
  const generateFingerprint = () => {
    return btoa(navigator.userAgent + window.screen.width).substring(0, 16);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query) return;
    setIsAnalyzing(true);
    setResults([]);

    try {
      /* 실제 배포용 Supabase Edge Function 호출 로직 (주석 해제 후 사용)
      const { data, error } = await supabase.functions.invoke('match-ingredients', {
        body: { query, targetCountry, isShadowRequest: false },
        headers: { 'x-fingerprint': generateFingerprint() }
      });
      if(error) throw error;
      setResults(data.data);
      setSeedTracker(data._seedTracker);
      */

      // [개발 테스트용 시뮬레이션 로직] - Edge Function의 거동을 프론트에서 모사
      setTimeout(() => {
        const mockData = [
          { id: 1, name: "Panthenol", desc: "Superior moisturizing and soothing properties.", tags: ["Moisturizing", "Soothing", "Low-Irritation"], similarity: (Math.random()*10 + 89).toFixed(2), regStatus: "Pass", hash: "0x883f...a2e1" },
          { id: 2, name: "Centella Asiatica", desc: "Regeneration and anti-inflammatory effects.", tags: ["Healing", "Anti-inflammatory"], similarity: (Math.random()*15 + 70).toFixed(2), regStatus: "Pass", hash: "0x21ba...c902" },
          { id: 3, name: "Niacinamide", desc: "Powerful brightening and barrier reinforcement.", tags: ["Brightening", "Barrier"], similarity: (Math.random()*20 + 50).toFixed(2), regStatus: targetCountry==='CN'?"Limit(3%)":"Pass", hash: "0x4fe1...d004" },
          { id: 4, name: "Adenosine", desc: "Functional anti-wrinkle certified ingredient.", tags: ["Wrinkle", "Elasticity", "Anti-aging"], similarity: (Math.random()*25 + 45).toFixed(2), regStatus: "Pass", hash: "0x77ae...b112" },
          { id: 5, name: "Retinol", desc: "Strongest anti-aging performance with caution.", tags: ["Anti-aging", "High-potency"], similarity: (Math.random()*30 + 35).toFixed(2), regStatus: targetCountry==='EU'?"Warning":targetCountry==='CN'?"Limit":"Pass", hash: "0x992c...e433" }
        ].sort((a, b) => b.similarity - a.similarity);
        
        setResults(mockData);
        setSeedTracker("a9c2b4"); // 난수화 시뮬레이션
        setIsAnalyzing(false);
      }, 1500);

    } catch (err) {
      console.error("Zero-Knowledge Error Response Received");
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500/30">
      {/* Background Visuals */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-blue-600/10 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-emerald-600/10 blur-[150px] rounded-full animate-pulse transition-all duration-1000" />
        <div className="absolute top-[40%] left-[50%] w-[30%] h-[30%] bg-cyan-600/5 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Header */}
      <nav className="sticky top-0 z-50 border-b border-white/10 backdrop-blur-md bg-black/30">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/20">
              <Layers className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl md:text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              K-BIO <span className="text-cyan-400 uppercase tracking-widest text-lg font-black">AI</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4 md:gap-8">
            <div className="flex items-center gap-2 bg-slate-900/50 border border-white/10 rounded-full px-3 py-1.5 hover:bg-slate-800 transition-colors">
              <Languages className="w-4 h-4 text-cyan-400" />
              <select 
                value={lang} onChange={(e) => setLang(e.target.value)}
                className="bg-transparent border-none text-[11px] font-black focus:ring-0 cursor-pointer appearance-none uppercase tracking-wider pr-1 text-white"
              >
                {Object.keys(TRANSLATIONS).map(l => (
                  <option key={l} value={l} className="bg-slate-950">{TRANSLATIONS[l].langName}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Search Section */}
        <section className="text-center mb-16 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-emerald-500/30 text-emerald-400 text-[10px] font-black mb-6 tracking-widest uppercase">
            <ShieldCheck className="w-3 h-3" /> {t.secNotice}
          </div>
          <h2 className="text-3xl md:text-5xl font-extrabold mb-8 tracking-tight leading-snug max-w-4xl mx-auto whitespace-pre-line bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-slate-400">
            {t.hero}
          </h2>

          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSearch} className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-700" />
              <div className="relative flex flex-col md:flex-row gap-3 p-2 rounded-2xl bg-slate-900/90 backdrop-blur-2xl border border-white/10 shadow-2xl">
                <div className="flex-1 flex items-center px-4">
                  <Search className="w-5 h-5 text-slate-500 mr-3 shrink-0" />
                  <input 
                    type="text" value={query} onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.placeholder}
                    className="w-full bg-transparent border-none focus:ring-0 text-base placeholder:text-slate-700 font-medium text-white outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 px-2">
                  <select 
                    value={targetCountry} onChange={(e) => setTargetCountry(e.target.value)}
                    className="bg-slate-800 border-none rounded-xl text-[11px] py-3 px-3 focus:ring-cyan-500/50 font-black text-white outline-none cursor-pointer"
                  >
                    <option value="US">🇺🇸 USA (FDA)</option>
                    <option value="EU">🇪🇺 EU (CPNP)</option>
                    <option value="CN">🇨🇳 China (NMPA)</option>
                    <option value="JP">🇯🇵 Japan (PMDA)</option>
                    <option value="KR">🇰🇷 Korea (MFDS)</option>
                  </select>
                  <button type="submit" disabled={isAnalyzing} className="bg-cyan-500 hover:bg-cyan-400 disabled:bg-cyan-700 text-slate-950 font-black px-8 py-3 rounded-xl transition-all shadow-lg text-xs uppercase tracking-widest hover:shadow-cyan-500/25">
                    {isAnalyzing ? "..." : t.matchBtn}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>

        {/* Info Comparison Before Search */}
        {!results.length && !isAnalyzing && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-20 max-w-5xl mx-auto opacity-80 hover:opacity-100 transition-opacity animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <div className="p-8 rounded-3xl bg-slate-900/40 border border-white/5 card-glow">
              <div className="flex justify-between mb-8">
                <h3 className="text-sm font-black text-slate-500 uppercase">{t.trad}</h3>
                <span className="text-3xl font-black text-slate-800">90 {t.days}</span>
              </div>
              <div className="space-y-4">
                <div className="h-2 w-3/4 bg-slate-800 rounded-full"></div>
                <div className="h-2 w-1/2 bg-slate-800 rounded-full"></div>
                <div className="h-2 w-2/3 bg-slate-800 rounded-full"></div>
              </div>
            </div>
            <div className="p-8 rounded-3xl bg-cyan-950/20 border border-cyan-500/20 card-glow">
              <div className="flex justify-between mb-8">
                <h3 className="text-sm font-black text-cyan-400 uppercase">{t.aiSol}</h3>
                <span className="text-3xl font-black text-cyan-400">72 {t.hours}</span>
              </div>
              <div className="space-y-4">
                 <div className="flex items-center gap-3 text-cyan-100 text-sm font-bold"><Zap className="w-4 h-4 text-cyan-400"/> Real-time Vector Matching</div>
                 <div className="flex items-center gap-3 text-cyan-100 text-sm font-bold"><ShieldCheck className="w-4 h-4 text-cyan-400"/> Edge-First Security</div>
                 <div className="flex items-center gap-3 text-cyan-100 text-sm font-bold"><Globe className="w-4 h-4 text-cyan-400"/> Global Regulatory DB</div>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {(isAnalyzing || results.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-6">
              {/* Security Engine Panel */}
              <div className="p-6 rounded-3xl bg-slate-900/60 border border-white/10 animate-fade-in-up">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xs font-black uppercase tracking-widest text-cyan-400 flex items-center gap-2">
                    <Activity className="w-4 h-4" /> {t.analysis}
                  </h3>
                </div>
                {isAnalyzing ? (
                  <div className="py-12 flex flex-col items-center">
                    <div className="w-10 h-10 border-2 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin mb-4" />
                    <span className="text-[10px] text-slate-600 uppercase tracking-widest">Obfuscating & Matching...</span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                      <span className="text-[10px] text-slate-500 uppercase block mb-1">Session Seed (HMAC)</span>
                      <span className="text-sm text-emerald-400 font-mono tracking-widest">{seedTracker}•••</span>
                    </div>
                    <div className="p-4 bg-black/40 rounded-xl border border-white/5 flex justify-between items-center">
                       <span className="text-[10px] text-slate-500 uppercase">Algo-Layer</span>
                       <span className="text-[10px] bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded font-bold">Edge Function Isolated</span>
                    </div>
                    <div className="p-4 bg-black/40 rounded-xl border border-white/5 flex justify-between items-center">
                       <span className="text-[10px] text-slate-500 uppercase">Client Fingerprint</span>
                       <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded font-bold">Verified ✓</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Regulatory Insight */}
              <div className="p-6 rounded-3xl bg-slate-900/60 border border-white/10 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                <h3 className="text-xs font-black uppercase text-blue-400 flex items-center gap-2 mb-4">
                  <FileSearch className="w-4 h-4" /> {t.insights}
                </h3>
                <div className="text-xs text-slate-400 leading-relaxed p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl italic">
                  {t.expertInsight}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              {results.map((item, index) => (
                <div key={item.id} className="p-6 rounded-3xl bg-slate-900/40 border border-white/10 hover:border-cyan-500/40 transition-all duration-300 card-glow animate-fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="w-20 h-20 bg-black/60 rounded-2xl border border-white/5 flex items-center justify-center shrink-0">
                      <Database className={`w-8 h-8 ${index === 0 ? 'text-cyan-400' : index === 1 ? 'text-blue-400' : 'text-slate-700'}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="text-xl font-bold">{item.name}</h4>
                          <span className="text-[10px] font-mono text-slate-600 uppercase">Hash: {item.hash}</span>
                        </div>
                        <div className="text-right flex items-center gap-4">
                           <div>
                             <div className="text-[10px] font-black text-slate-600 uppercase">{t.score}</div>
                             <div className={`text-lg font-black ${parseFloat(item.similarity) >= 80 ? 'text-cyan-400' : parseFloat(item.similarity) >= 60 ? 'text-blue-400' : 'text-slate-500'}`}>{item.similarity}%</div>
                           </div>
                           <div className={`px-2 py-1 rounded text-[10px] font-black uppercase border ${
                             item.regStatus === 'Pass' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                           }`}>
                             {item.regStatus}
                           </div>
                        </div>
                      </div>
                      <p className="text-sm text-slate-400 mb-4">{item.desc}</p>
                      <div className="flex justify-between items-center">
                        <div className="flex gap-2 flex-wrap">
                          {item.tags.map(tag => (
                            <span key={tag} className="px-2 py-1 rounded bg-white/5 border border-white/5 text-[9px] font-black text-slate-500 uppercase">#{tag}</span>
                          ))}
                        </div>
                        <button className="flex items-center gap-2 px-6 py-2.5 bg-white text-slate-950 font-black rounded-xl text-[10px] uppercase hover:bg-cyan-400 transition-colors shrink-0 hover:shadow-lg hover:shadow-cyan-400/20">
                          <Truck className="w-4 h-4" /> {t.order}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-600 text-xs">
            <ShieldCheck className="w-3 h-3" />
            <span>AlgoShield Edge-First Architecture • Patent No. 2026-XXXXXX</span>
          </div>
          <div className="text-slate-700 text-xs">
            © 2026 K-BIO AI Global Sourcing Platform. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
