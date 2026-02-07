
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { 
  TrendingUp, 
  Shield, 
  Settings, 
  History, 
  Users, 
  Play, 
  Square, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight, 
  Zap, 
  Lock,
  Menu,
  X,
  CreditCard,
  BarChart3,
  LogOut,
  RefreshCw,
  Search,
  ExternalLink,
  Info,
  Activity,
  ShieldCheck,
  MousePointer2,
  UserPlus,
  Trash2,
  Ban,
  DollarSign,
  Plus
} from 'lucide-react';

// --- Supabase Client ---
const SUPABASE_URL = 'https://qzzeikcejapzpfqhuhrt.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF6emVpa2NlamFwenBmcWh1aHJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA0MzA2OTAsImV4cCI6MjA4NjAwNjY5MH0.SP2kVEUO0SLwXFPX9rG_2FxGkKiqAHLDjGpKTjH1VjE';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// --- Types ---
type View = 'dashboard' | 'strategies' | 'history' | 'settings' | 'admin' | 'subscription' | 'admin-management';
type SubscriptionType = 'free' | 'premium';
type AdminRole = 'Full' | 'Support' | 'Billing';

interface Profile {
  id: string;
  email: string;
  subscription: SubscriptionType;
  expiry?: string;
  is_admin: boolean;
  admin_role?: AdminRole;
  is_blocked: boolean;
  api_key?: string;
  api_secret?: string;
}

interface StrategyConfig {
  id: string;
  user_id: string;
  name: string;
  description: string;
  enabled: boolean;
  min_bid: number;
  max_bid: number;
  target_bid: number;
  lot_size: number;
  stop_loss: number;
  scheduled_time: string;
}

interface SystemConfig {
  upi_id: string;
  usdt_address: string;
}

// --- Hardcoded Initial Admins ---
const INITIAL_ADMINS = ['tradewithajith@gmail.com', 'ajithshorts123@gmail.com'];

// --- Components ---
const Button = ({ children, variant = 'primary', size = 'md', className = '', loading = false, ...props }: any) => {
  const base = "inline-flex items-center justify-center font-medium transition-all duration-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap";
  const variants: any = {
    primary: "bg-[#00c087] hover:bg-[#00a674] text-white shadow-lg shadow-[#00c08722]",
    secondary: "bg-[#1e2026] hover:bg-[#2a2d36] text-gray-200 border border-[#2d3139]",
    accent: "bg-[#f0b90b] hover:bg-[#d9a60a] text-black shadow-lg shadow-[#f0b90b22]",
    danger: "bg-[#ff3b69] hover:bg-[#e5355e] text-white shadow-lg shadow-[#ff3b6922]",
    outline: "border border-[#2d3139] hover:border-[#00c087] text-gray-300 hover:text-[#00c087]"
  };
  const sizes: any = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base"
  };
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {loading && <RefreshCw size={16} className="animate-spin mr-2" />}
      {children}
    </button>
  );
};

const Card = ({ children, className = '', title, subtitle, icon: Icon, extra }: any) => (
  <div className={`bg-[#16171d] border border-[#2d3139] rounded-xl overflow-hidden ${className}`}>
    {(title || Icon) && (
      <div className="px-5 py-4 border-b border-[#2d3139] flex items-center justify-between">
        <div className="flex items-center gap-2">
          {Icon && <Icon size={16} className="text-[#00c087]" />}
          <div>
            <h3 className="text-sm font-semibold text-gray-100">{title}</h3>
            {subtitle && <p className="text-[10px] text-gray-500">{subtitle}</p>}
          </div>
        </div>
        {extra && <div>{extra}</div>}
      </div>
    )}
    <div className="p-5">{children}</div>
  </div>
);

const Input = ({ label, icon: Icon, className = '', ...props }: any) => (
  <div className={`space-y-1.5 ${className}`}>
    {label && <label className="text-xs font-medium text-gray-400 block">{label}</label>}
    <div className="relative group">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#00c087] transition-colors">
          <Icon size={16} />
        </div>
      )}
      <input 
        className={`w-full bg-[#0d0e12] border border-[#2d3139] focus:border-[#00c087] text-sm text-gray-100 rounded-lg py-2 ${Icon ? 'pl-10' : 'px-3'} outline-none transition-all placeholder:text-gray-600`}
        {...props}
      />
    </div>
  </div>
);

export function DeltaAutoPlatform() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [loading, setLoading] = useState(true);
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  
  // App Data
  const [strategies, setStrategies] = useState<StrategyConfig[]>([]);
  const [allUsers, setAllUsers] = useState<Profile[]>([]);
  const [systemConfig, setSystemConfig] = useState<SystemConfig>({
    upi_id: 'loading...',
    usdt_address: 'loading...'
  });

  // Auth/Admin Inputs
  const [emailInput, setEmailInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminRoleInput, setAdminRoleInput] = useState<AdminRole>('Support');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setSession(session);
        fetchProfile(session.user.id, session.user.email);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (newSession) {
        setSession(newSession);
        fetchProfile(newSession.user.id, newSession.user.email);
      } else {
        setSession(null);
        setProfile(null);
        setLoading(false);
        setIsAuthorizing(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string, email: string | undefined, retryCount = 0) => {
    try {
      if (retryCount === 0) setIsAuthorizing(true);
      
      let { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      // IF data is null, regardless of error code, we need to handle it
      if (!data) {
        if (retryCount < 3) {
          console.log(`Profile search empty, retrying in 1.5s... (${retryCount + 1}/3)`);
          setTimeout(() => fetchProfile(userId, email, retryCount + 1), 1500);
          return;
        }

        // FORCED CREATION if retries exhausted
        console.warn('Profile missing after retries. Forcing database entry.');
        const isAdmin = email ? INITIAL_ADMINS.includes(email) : false;
        
        const { data: forcedProfile, error: forcedError } = await supabase
          .from('profiles')
          .insert({
            id: userId,
            email: email || 'unknown',
            subscription: 'free',
            is_admin: isAdmin,
            admin_role: isAdmin ? 'Full' : null,
            is_blocked: false
          })
          .select()
          .single();

        if (forcedError) {
          console.error('Critical Database Failure:', forcedError);
          // If the insert failed, it might mean the record ALREADY existed but select failed.
          // Try one LAST select.
          const { data: lastChance } = await supabase.from('profiles').select('*').eq('id', userId).single();
          if (lastChance) data = lastChance;
          else {
            // Virtual Guest session fallback
            setProfile({
              id: userId,
              email: email || 'guest',
              subscription: 'free',
              is_admin: isAdmin,
              is_blocked: false
            });
            setLoading(false);
            setIsAuthorizing(false);
            return;
          }
        } else {
          data = forcedProfile;
        }
      }

      if (data) {
        if (data.is_blocked) {
          await supabase.auth.signOut();
          setAuthError('Access Denied: Your account has been suspended.');
          setProfile(null);
          setLoading(false);
          setIsAuthorizing(false);
          return;
        }

        setProfile(data);
        if (data.is_admin) fetchAdminData();
        else {
          fetchUserData(userId);
          fetchSystemConfig();
        }
      }
    } catch (err) {
      console.error('Profile Logic Exception:', err);
      setAuthError('Handshake failed. Refresh terminal.');
    } finally {
      setLoading(false);
      setIsAuthorizing(false);
    }
  };

  const fetchUserData = async (userId: string) => {
    const { data: strats } = await supabase.from('strategies').select('*').eq('user_id', userId);
    setStrategies(strats || []);
  };

  const fetchSystemConfig = async () => {
    const { data: config } = await supabase.from('system_config').select('*').single();
    if (config) setSystemConfig(config);
  };

  const fetchAdminData = async () => {
    const { data: users } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    const { data: config } = await supabase.from('system_config').select('*').single();
    if (users) setAllUsers(users);
    if (config) setSystemConfig(config);
  };

  const handleLogin = async () => {
    if (!emailInput || !passInput) return;
    setAuthError('');
    setIsAuthorizing(true);
    const { error } = await supabase.auth.signInWithPassword({ email: emailInput, password: passInput });
    
    if (error) {
      setAuthError(error.message);
      setIsAuthorizing(false);
    }
    // Success is handled by the onAuthStateChange listener
  };

  const handleSignUp = async () => {
    if (!emailInput || !passInput) return;
    setAuthError('');
    setIsAuthorizing(true);
    const { error } = await supabase.auth.signUp({ email: emailInput, password: passInput });
    
    if (error) {
      setAuthError(error.message);
      setIsAuthorizing(false);
    } else {
      alert('Success! Check your email for a verification link. You must verify before logging in.');
      setIsAuthorizing(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    await supabase.auth.signOut();
  };

  const initializeDefaultStrategies = async () => {
    if (!profile) return;
    const defaults = [
      { user_id: profile.id, name: 'Today Expiry Straddle', description: 'BTC Delta-Neutral Selling', scheduled_time: '15:51', target_bid: 50, lot_size: 600 },
      { user_id: profile.id, name: 'Tomorrow Expiry Straddle', description: 'BTC Weekly Alpha', scheduled_time: '23:30', target_bid: 80, lot_size: 1200 },
      { user_id: profile.id, name: 'Capital Guard', description: 'Emergency Account Flattener', scheduled_time: '06:30', target_bid: 0, lot_size: 0 }
    ];
    const { error } = await supabase.from('strategies').insert(defaults);
    if (!error) fetchUserData(profile.id);
  };

  const toggleStrategy = async (stratId: string, currentState: boolean) => {
    const { error } = await supabase.from('strategies').update({ enabled: !currentState }).eq('id', stratId);
    if (!error && profile) fetchUserData(profile.id);
  };

  const updateUserProfile = async (userId: string, updates: Partial<Profile>) => {
    const { error } = await supabase.from('profiles').update(updates).eq('id', userId);
    if (!error) fetchAdminData();
    else alert('Update failed.');
  };

  const deleteUser = async (userId: string) => {
    if (!confirm('Permanent delete profile?')) return;
    const { error } = await supabase.from('profiles').delete().eq('id', userId);
    if (!error) fetchAdminData();
  };

  const updateGlobalPayment = async () => {
    const { error } = await supabase.from('system_config').upsert({ id: 1, ...systemConfig });
    if (!error) alert('Updated.');
  };

  const promoteAdmin = async () => {
    if (!adminEmailInput) return;
    const { error } = await supabase.from('profiles').update({ 
      is_admin: true, 
      admin_role: adminRoleInput 
    }).eq('email', adminEmailInput);
    if (!error) {
      alert('Privileges granted.');
      fetchAdminData();
      setAdminEmailInput('');
    }
  };

  if (loading && !profile) return (
    <div className="min-h-screen bg-[#0d0e12] flex flex-col items-center justify-center gap-4">
      <Zap className="text-[#00c087] animate-pulse" size={48} />
      <p className="text-gray-500 font-black tracking-widest text-[10px] animate-pulse uppercase">Syncing Terminal Data...</p>
    </div>
  );

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#0d0e12] flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="text-center mb-8">
            <div className="inline-flex p-3 bg-[#00c08711] rounded-2xl mb-4 border border-[#00c08722]">
              <Zap className="text-[#00c087]" size={32} />
            </div>
            <h1 className="text-3xl font-black text-white italic tracking-tighter uppercase mb-1">DeltaAuto</h1>
            <p className="text-gray-500 text-[10px] font-bold tracking-[0.2em] uppercase">Enterprise Crypto Options</p>
          </div>
          <Card className="border-t-4 border-t-[#00c087] shadow-2xl">
            <div className="space-y-4">
              <Input label="Email Identity" type="email" value={emailInput} onChange={(e: any) => setEmailInput(e.target.value)} icon={Search} placeholder="trader@delta.com" disabled={isAuthorizing} />
              <Input label="Access Key" type="password" value={passInput} onChange={(e: any) => setPassInput(e.target.value)} icon={Lock} placeholder="••••••••" disabled={isAuthorizing} />
              
              {authError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-[10px] font-black uppercase tracking-tight text-center animate-bounce">
                  {authError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <Button onClick={handleLogin} loading={isAuthorizing} disabled={isAuthorizing}>AUTHORIZE</Button>
                <Button variant="secondary" onClick={handleSignUp} disabled={isAuthorizing}>REGISTER</Button>
              </div>

              {isAuthorizing && (
                <p className="text-center text-[9px] text-gray-500 font-black uppercase tracking-widest animate-pulse mt-4">
                  Establishing Secure Bridge...
                </p>
              )}
            </div>
          </Card>
          <p className="text-center mt-8 text-[9px] text-gray-600 font-bold uppercase tracking-[0.3em]">SECURE NODE: QZZEIKCEJAPZPFQHURT</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0e12] flex flex-col lg:flex-row text-gray-200 selection:bg-[#00c08733]">
      <aside className="w-full lg:w-64 bg-[#16171d] border-r border-[#2d3139] flex flex-col p-6 shadow-2xl z-50">
        <div className="flex items-center gap-3 mb-10 group cursor-default">
          <div className="p-2 bg-[#00c08722] rounded-lg group-hover:rotate-12 transition-transform">
            <Zap className="text-[#00c087]" size={20} />
          </div>
          <span className="font-black text-xl italic uppercase tracking-tighter text-white">DeltaAuto</span>
        </div>
        
        <nav className="space-y-2 flex-1">
          <button onClick={() => setCurrentView('dashboard')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'dashboard' ? 'bg-[#00c087] text-white shadow-lg' : 'text-gray-400 hover:bg-[#1e2026] hover:text-white'}`}>
            <Activity size={18} /> <span className="text-xs font-black uppercase tracking-widest">Cockpit</span>
          </button>
          <button onClick={() => setCurrentView('strategies')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'strategies' ? 'bg-[#00c087] text-white shadow-lg' : 'text-gray-400 hover:bg-[#1e2026] hover:text-white'}`}>
            <Settings size={18} /> <span className="text-xs font-black uppercase tracking-widest">Strategies</span>
          </button>
          <button onClick={() => setCurrentView('subscription')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'subscription' ? 'bg-[#00c087] text-white shadow-lg' : 'text-gray-400 hover:bg-[#1e2026] hover:text-white'}`}>
            <CreditCard size={18} /> <span className="text-xs font-black uppercase tracking-widest">Billing</span>
          </button>
          
          {profile.is_admin && (
            <div className="pt-6 mt-6 border-t border-[#2d3139] space-y-2">
              <p className="px-4 text-[9px] font-black text-gray-600 uppercase tracking-[0.2em] mb-3">Administrator</p>
              <button onClick={() => setCurrentView('admin')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'admin' ? 'bg-[#f0b90b] text-black shadow-lg' : 'text-gray-400 hover:bg-[#1e2026] hover:text-white'}`}>
                <Users size={18} /> <span className="text-xs font-black uppercase tracking-widest">User Mgmt</span>
              </button>
              {profile.admin_role === 'Full' && (
                <button onClick={() => setCurrentView('admin-management')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'admin-management' ? 'bg-[#f0b90b] text-black shadow-lg' : 'text-gray-400 hover:bg-[#1e2026] hover:text-white'}`}>
                  <ShieldCheck size={18} /> <span className="text-xs font-black uppercase tracking-widest">Admin Mgmt</span>
                </button>
              )}
            </div>
          )}
        </nav>

        <div className="mt-auto pt-6 border-t border-[#2d3139]">
          <div className="flex items-center gap-3 mb-6 p-2 rounded-xl bg-[#0d0e12]/30 border border-white/5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00c087] to-[#f0b90b] flex items-center justify-center text-xs font-black text-black shadow-lg ring-2 ring-white/5">
              {profile.email ? profile.email[0].toUpperCase() : '?'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-black truncate text-gray-200">{profile.email}</p>
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${profile.subscription === 'premium' ? 'bg-[#f0b90b]' : 'bg-gray-600'}`}></div>
                <p className="text-[9px] text-gray-500 uppercase font-black tracking-widest">{profile.subscription || 'Free'} Member</p>
              </div>
            </div>
          </div>
          <Button variant="danger" size="sm" className="w-full text-[10px] font-black uppercase tracking-widest" onClick={handleLogout}><LogOut size={14} className="mr-2" /> End Session</Button>
        </div>
      </aside>

      <main className="flex-1 p-6 lg:p-10 overflow-y-auto max-h-screen bg-[radial-gradient(circle_at_top_right,#16171d_0%,#0d0e12_100%)]">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {currentView === 'dashboard' && (
             <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white">System Status</h2>
                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Live Performance Matrix</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Terminal Time</p>
                    <p className="text-lg font-black font-mono text-white">IST {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card title="Account Alpha" icon={Activity} className="border-l-4 border-l-[#00c087] hover:translate-y-[-2px] transition-transform">
                    <p className="text-2xl font-black font-mono">₹124,500</p>
                    <p className="text-[10px] text-[#00c087] font-black uppercase tracking-widest mt-1">+12.4% Net Change</p>
                  </Card>
                  <Card title="Active Protocols" icon={Zap} className="hover:translate-y-[-2px] transition-transform">
                    <p className="text-2xl font-black font-mono">{strategies.filter(s => s.enabled).length} ACTIVE</p>
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">Out of {strategies.length} Initialized</p>
                  </Card>
                  <Card title="Guard Status" icon={ShieldCheck} className="hover:translate-y-[-2px] transition-transform border-l-4 border-l-[#f0b90b]">
                    <p className="text-2xl font-black font-mono uppercase">Operational</p>
                    <p className="text-[10px] text-[#f0b90b] font-black uppercase tracking-widest mt-1">Global Safety: Active</p>
                  </Card>
                </div>

                <Card title="Recent Network Events" icon={History}>
                  <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-[#0d0e12] border border-[#2d3139] hover:border-white/10 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded bg-[#00c08711] flex items-center justify-center">
                            <TrendingUp size={14} className="text-[#00c087]" />
                          </div>
                          <div>
                            <p className="text-xs font-black text-gray-200 uppercase">BTC-STRADDLE-EXPIRED</p>
                            <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">Oct 25 • 15:51 IST</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-black text-[#00c087]">+₹845.00</p>
                          <p className="text-[8px] font-black text-gray-600 tracking-widest uppercase">Verified</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
             </div>
          )}

          {currentView === 'admin' && profile.is_admin && (
            <Card title="User Registry Control" icon={Users} subtitle="Administrative Overrides for All Participants">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#2d3139] text-gray-500 text-[10px] font-black uppercase tracking-widest">
                      <th className="pb-4">Email Entity</th>
                      <th className="pb-4">Tier</th>
                      <th className="pb-4">Role</th>
                      <th className="pb-4">Status</th>
                      <th className="pb-4 text-right">Emergency Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2d3139]">
                    {allUsers.map(u => (
                      <tr key={u.id} className="hover:bg-white/5 transition-colors group">
                        <td className="py-4 font-bold text-xs">{u.email}</td>
                        <td className="py-4">
                          <select 
                            className="bg-[#0d0e12] border border-[#2d3139] text-[10px] font-bold text-gray-300 rounded px-2 py-1 outline-none focus:border-[#00c087]"
                            value={u.subscription}
                            onChange={(e) => updateUserProfile(u.id, { subscription: e.target.value as SubscriptionType })}
                          >
                            <option value="free">FREE</option>
                            <option value="premium">PREMIUM</option>
                          </select>
                        </td>
                        <td className="py-4">
                           <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${u.is_admin ? 'bg-[#f0b90b22] text-[#f0b90b]' : 'bg-gray-500/10 text-gray-500'}`}>
                              {u.is_admin ? (u.admin_role || 'Admin') : 'User'}
                           </span>
                        </td>
                        <td className="py-4">
                           <div className="flex items-center gap-2">
                             <div className={`w-1.5 h-1.5 rounded-full ${u.is_blocked ? 'bg-[#ff3b69]' : 'bg-[#00c087]'}`} />
                             <span className="text-[9px] font-black uppercase tracking-widest">{u.is_blocked ? 'Blocked' : 'Active'}</span>
                           </div>
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                            <Button variant={u.is_blocked ? 'primary' : 'danger'} size="sm" className="h-8 w-8 !p-0" onClick={() => updateUserProfile(u.id, { is_blocked: !u.is_blocked })}>
                              {u.is_blocked ? <CheckCircle2 size={14} /> : <Ban size={14} />}
                            </Button>
                            <Button variant="outline" size="sm" className="h-8 w-8 !p-0 border-red-500/20 hover:bg-red-500/10" onClick={() => deleteUser(u.id)}>
                              <Trash2 size={14} className="text-[#ff3b69]" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {currentView === 'admin-management' && profile.is_admin && profile.admin_role === 'Full' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <Card title="Promote Administrative Delegate" icon={UserPlus} subtitle="Elevate existing participants to system operators">
                <div className="flex flex-col md:flex-row gap-4 items-end">
                  <Input label="Registry Email" className="flex-1" value={adminEmailInput} onChange={(e: any) => setAdminEmailInput(e.target.value)} placeholder="existing-user@delta.com" />
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-400 block uppercase">Assigned Authority</label>
                    <select 
                      className="bg-[#0d0e12] border border-[#2d3139] h-[38px] px-3 rounded-lg text-[10px] font-black uppercase text-white outline-none focus:border-[#f0b90b]"
                      value={adminRoleInput}
                      onChange={(e: any) => setAdminRoleInput(e.target.value)}
                    >
                      <option value="Full">Full Authority</option>
                      <option value="Support">Support Access</option>
                      <option value="Billing">Billing Control</option>
                    </select>
                  </div>
                  <Button variant="accent" onClick={promoteAdmin} className="h-[38px] font-black italic tracking-widest text-[10px]">GRANT PRIVILEGES</Button>
                </div>
              </Card>

              <Card title="Master Node Configuration" icon={DollarSign} subtitle="System-wide Settlement Parameters">
                <div className="space-y-6">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input label="Global UPI ID" value={systemConfig.upi_id} onChange={(e: any) => setSystemConfig({...systemConfig, upi_id: e.target.value})} placeholder="merchant@upi" />
                      <Input label="USDT BEP-20 Wallet" value={systemConfig.usdt_address} onChange={(e: any) => setSystemConfig({...systemConfig, usdt_address: e.target.value})} placeholder="0x..." />
                   </div>
                   <Button onClick={updateGlobalPayment} className="w-full font-black italic tracking-widest">SAVE GLOBAL PARAMETERS</Button>
                </div>
              </Card>
            </div>
          )}

          {currentView === 'subscription' && (
            <div className="max-w-4xl mx-auto py-10 animate-in zoom-in-95 duration-500">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-4 text-white">Settlement Gateways</h2>
                <p className="text-gray-500 text-[10px] font-bold tracking-[0.3em] uppercase">Premium Protocol Activation</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <Card title="Standard Member" className="opacity-40 grayscale pointer-events-none">
                    <p className="text-4xl font-black mb-6 text-white font-mono">₹0.00</p>
                    <ul className="text-[10px] space-y-3 font-bold uppercase tracking-widest text-gray-400">
                      <li className="flex items-center gap-2"><CheckCircle2 size={14} /> Analytics Dashboard</li>
                      <li className="flex items-center gap-2"><CheckCircle2 size={14} /> Strategy Configuration</li>
                      <li className="flex items-center gap-2 text-gray-700"><X size={14} /> Automated Execution</li>
                    </ul>
                 </Card>
                 
                 <Card title="Elite Automator" className="border-4 border-[#f0b90b] shadow-[0_20px_50px_rgba(240,185,11,0.1)] relative overflow-visible">
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#f0b90b] text-black text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest">Best Value</div>
                    <p className="text-[10px] font-black text-[#f0b90b] mb-4 uppercase tracking-[0.2em]">Unlimited Cloud Protocols</p>
                    
                    <div className="p-5 bg-[#0d0e12] rounded-xl border border-white/5 space-y-5 mb-8">
                      <div className="group cursor-pointer" onClick={() => { navigator.clipboard.writeText(systemConfig.upi_id); alert('Copied!'); }}>
                        <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest mb-1">UPI Gateway</p>
                        <p className="text-xs font-black font-mono text-white flex items-center justify-between">
                          {systemConfig.upi_id} <MousePointer2 size={12} className="text-[#00c087] opacity-0 group-hover:opacity-100 transition-opacity" />
                        </p>
                      </div>
                      <div className="group cursor-pointer" onClick={() => { navigator.clipboard.writeText(systemConfig.usdt_address); alert('Copied!'); }}>
                        <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest mb-1">USDT Address (BEP-20)</p>
                        <p className="text-[10px] font-black font-mono text-white truncate flex items-center justify-between">
                          {systemConfig.usdt_address} <MousePointer2 size={12} className="text-[#00c087] opacity-0 group-hover:opacity-100 transition-opacity" />
                        </p>
                      </div>
                    </div>

                    <Button variant="accent" className="w-full py-4 font-black italic tracking-[0.1em] text-xs">
                      <ExternalLink size={18} className="mr-3" /> VERIFY ON TELEGRAM
                    </Button>
                    <p className="text-center mt-4 text-[8px] font-bold text-gray-600 uppercase tracking-widest">Manual Verification Takes 5-15 Minutes</p>
                 </Card>
              </div>
            </div>
          )}

          {currentView === 'strategies' && (
             <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="flex justify-between items-center">
                   <div>
                     <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white">Bot Orchestrator</h2>
                     <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Automated Order Execution</p>
                   </div>
                   <div className="flex gap-2">
                     <Button onClick={() => profile && fetchUserData(profile.id)} variant="outline" size="sm" className="h-10 text-[10px] font-black uppercase tracking-widest"><RefreshCw size={14} className="mr-2" /> Sync</Button>
                     {strategies.length === 0 && <Button onClick={initializeDefaultStrategies} variant="primary" size="sm" className="h-10 text-[10px] font-black uppercase tracking-widest"><Plus size={14} className="mr-2" /> Init Defaults</Button>}
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {strategies.length === 0 ? (
                     <Card className="col-span-full text-center py-20 bg-[#16171d]/50 border-dashed border-2 border-white/5">
                       <ShieldCheck size={48} className="mx-auto mb-4 opacity-10" />
                       <p className="text-xs font-black uppercase tracking-widest text-gray-600 mb-6">No Node Protocols Initialized</p>
                       <Button onClick={initializeDefaultStrategies} variant="outline" size="md">Populate Strategy Defaults</Button>
                     </Card>
                   ) : (
                     strategies.map(s => (
                       <Card key={s.id} title={s.name} subtitle={s.description} extra={s.enabled ? <div className="flex items-center gap-1.5"><span className="text-[8px] font-black text-[#00c087] uppercase">Streaming</span><div className="w-2 h-2 rounded-full bg-[#00c087] animate-pulse shadow-[0_0_8px_rgba(0,192,135,0.5)]" /></div> : <span className="text-[8px] font-black text-gray-600 uppercase">Halted</span>}>
                         <div className="grid grid-cols-3 gap-4 text-[10px] mb-6">
                            <div className="p-2 rounded-lg bg-[#0d0e12] border border-white/5">
                               <p className="text-gray-500 font-black uppercase tracking-tighter mb-1">Target</p>
                               <p className="font-mono text-white">₹{s.target_bid}</p>
                            </div>
                            <div className="p-2 rounded-lg bg-[#0d0e12] border border-white/5">
                               <p className="text-gray-500 font-black uppercase tracking-tighter mb-1">Lot Size</p>
                               <p className="font-mono text-white">{s.lot_size}</p>
                            </div>
                            <div className="p-2 rounded-lg bg-[#0d0e12] border border-white/5">
                               <p className="text-gray-500 font-black uppercase tracking-tighter mb-1">Schedule</p>
                               <p className="font-mono text-white">{s.scheduled_time} IST</p>
                            </div>
                         </div>
                         <Button className="w-full h-10 text-[10px] font-black uppercase tracking-widest" variant={s.enabled ? 'danger' : 'primary'} onClick={() => toggleStrategy(s.id, s.enabled)}>
                           {s.enabled ? (
                             <><Square size={14} className="mr-2" /> Kill Protocol</>
                           ) : (
                             <><Play size={14} className="mr-2" /> Activate Protocol</>
                           )}
                         </Button>
                       </Card>
                     ))
                   )}
                </div>
             </div>
          )}

        </div>
      </main>
    </div>
  );
}

const root = createRoot(document.getElementById('root')!);
root.render(<DeltaAutoPlatform />);
