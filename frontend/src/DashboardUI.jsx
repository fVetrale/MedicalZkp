import React from 'react';
import { Wallet, Shield, Activity, Loader2, RefreshCw, LogOut, Key, FileText, CheckCircle, ArrowLeft, User, Clock } from 'lucide-react';

const DashboardUI = ({
    account,
    view,
    setView,
    patientsList,
    history,
    unlockedPatient,
    connectWallet,
    disconnect,
    handleAccess,
    fetchPatients,
    fetchHistory,
    loadingPatients,
    processingId,
    isRefreshingHistory
}) => {

    // --- FORMATTERS ---
    const formatPatientId = (hexId) => hexId ? (hexId.toString().startsWith('0x') ? parseInt(hexId, 16) : hexId) : "-";

    const formatTimestamp = (ts) => {
    if (!ts) return "--";
    try {
        // Gestione se arriva come stringa o numero
        let timestamp = ts;
        // Se è numerico (secondi/nanosecondi), lo convertiamo in millisecondi per JS
        if (!isNaN(Number(ts))) {
            timestamp = Number(ts);
            if (timestamp < 100000000000) timestamp = timestamp * 1000;
        }
        
        const date = new Date(timestamp);
        
        // USARE QUESTO PER IL FUSO ORARIO ITALIANO CORRETTO
        return new Intl.DateTimeFormat('it-IT', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Europe/Rome' // <--- ECCO IL FIX CHE AGGIUNGE L'ORA MANCANTE
        }).format(date);

    } catch (e) { return ts; }
    };

    // --- SCHERMATA LOGIN (Se non connesso) ---
    if (!account) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-900 font-sans p-4">
                <div className="bg-white p-8 md:p-12 rounded-3xl shadow-2xl text-center max-w-md w-full border border-gray-100">
                    <div className="mb-6 bg-blue-600 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-blue-200">
                        <Shield size={40} className="text-white" />
                    </div>
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">Medical ZK</h1>
                    <p className="text-gray-500 mb-8 text-lg">Portale Clinico Sicuro</p>
                    <button onClick={connectWallet} className="w-full bg-gray-900 hover:bg-black text-white py-4 rounded-xl font-bold text-lg shadow-xl transition transform active:scale-95 flex justify-center items-center gap-3">
                        <Wallet size={24} /> Connetti Wallet
                    </button>
                </div>
            </div>
        );
    }

    // --- DASHBOARD PRINCIPALE ---
    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 font-sans flex flex-col w-full">

            {/* NAVBAR */}
            <nav className="bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-50 flex justify-between items-center shadow-sm w-full">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-600 p-2 rounded-lg text-white"><Shield size={24} /></div>
                    <span className="text-xl font-bold text-gray-800 tracking-tight hidden md:block">Medical ZK Dashboard</span>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden md:flex flex-col items-end mr-2">
                        <span className="text-xs text-gray-400 uppercase font-bold">Dottore Connesso</span>
                        <span className="text-sm font-mono font-medium text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
                            {account.substring(0, 6)}...{account.substring(account.length - 4)}
                        </span>
                    </div>
                    <button onClick={disconnect} className="bg-red-50 hover:bg-red-100 text-red-600 p-3 rounded-xl transition shadow-sm border border-red-100 group">
                        <LogOut size={20} className="group-hover:scale-110 transition-transform" />
                    </button>
                </div>
            </nav>

            <main className="flex-grow container mx-auto p-4 md:p-8 max-w-7xl w-full">

                {/* MENU TABS (Solo se non siamo dentro una cartella) */}
                {view !== 'record' && (
                    <div className="flex gap-4 mb-8">
                        <button
                            onClick={() => setView('home')}
                            className={`flex-1 py-4 rounded-2xl font-bold text-lg transition shadow-sm border-2 flex items-center justify-center gap-2
                    ${view === 'home' ? 'bg-white border-blue-600 text-blue-600 shadow-md' : 'bg-white border-transparent text-gray-400 hover:bg-gray-100'}`}
                        >
                            <User size={20} /> Pazienti
                        </button>
                        <button
                            onClick={() => { fetchHistory(); setView('history'); }}
                            className={`flex-1 py-4 rounded-2xl font-bold text-lg transition shadow-sm border-2 flex items-center justify-center gap-2
                    ${view === 'history' ? 'bg-white border-purple-600 text-purple-600 shadow-md' : 'bg-white border-transparent text-gray-400 hover:bg-gray-100'}`}
                        >
                            <Activity size={20} /> Registro Accessi
                        </button>
                    </div>
                )}

                {/* --- VISTA: LISTA PAZIENTI (A CARD) --- */}
                {view === 'home' && (
                    <div className="space-y-6 animate-in fade-in duration-500">
                        <div className="flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-gray-800">Cartelle Disponibili</h2>
                            <button onClick={fetchPatients} className="text-blue-500 hover:bg-blue-50 p-2 rounded-full transition"><RefreshCw size={24} /></button>
                        </div>

                        {loadingPatients ? (
                            <div className="py-20 text-center text-gray-400"><Loader2 className="animate-spin mx-auto mb-4" size={40} />Caricamento Blockchain...</div>
                        ) : patientsList.length === 0 ? (
                            <div className="py-20 text-center text-gray-400 bg-white rounded-3xl border border-dashed border-gray-300">Nessun paziente trovato.</div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {patientsList.map((hexId, i) => (
                                    <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-lg hover:shadow-xl transition-shadow flex flex-col justify-between h-56 group">
                                        <div>
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">ID Cartella</span>
                                                    <div className="text-3xl font-bold text-gray-800 mt-1">{formatPatientId(hexId)}</div>
                                                </div>
                                                <div className="bg-blue-50 text-blue-600 p-3 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                                    <FileText size={28} />
                                                </div>
                                            </div>
                                            <div className="text-xs text-gray-400 font-mono truncate bg-gray-50 p-2 rounded-lg">
                                                HASH: {hexId}
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => handleAccess(hexId)}
                                            disabled={processingId !== null}
                                            className="w-full bg-gray-900 hover:bg-blue-600 text-white py-3 rounded-xl font-medium transition flex justify-center items-center gap-2 mt-4 shadow-md"
                                        >
                                            {processingId === hexId ? <Loader2 size={18} className="animate-spin" /> : <Key size={18} />}
                                            {processingId === hexId ? "Verifica ZK..." : "Accedi Sicuro"}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* --- VISTA: CARTELLA CLINICA (DATI REALI) --- */}
                {view === 'record' && unlockedPatient && (
                    <div className="animate-in fade-in zoom-in duration-300 max-w-5xl mx-auto w-full">
                        <button onClick={() => setView('home')} className="mb-6 text-gray-500 hover:text-gray-900 flex items-center gap-2 font-medium transition">
                            <ArrowLeft size={20} /> Torna ai Pazienti
                        </button>

                        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
                            <div className="bg-emerald-500 p-8 text-white flex flex-col md:flex-row justify-between items-center gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm"><CheckCircle size={40} /></div>
                                    <div>
                                        <h2 className="text-3xl font-bold">Paziente {unlockedPatient.id}</h2>
                                        <p className="text-emerald-100 font-medium opacity-90">Accesso Autorizzato tramite Zero-Knowledge Proof</p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 md:p-10">
                                {/* BOX DATI REALI */}
                                <div className="bg-gray-50 rounded-2xl p-8 border border-gray-200 mb-8 shadow-inner">
                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <FileText size={16} /> Dati Clinici Decriptati
                                    </h3>
                                    <p className="text-xl text-gray-800 leading-relaxed font-serif whitespace-pre-wrap">
                                        {unlockedPatient.dati}
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="p-4 rounded-xl border border-gray-100 bg-white">
                                        <p className="text-xs text-gray-400 uppercase font-bold mb-1">Medico Verificatore (ZK-Hash)</p>
                                        <p className="font-mono text-xs text-gray-600 break-all">{unlockedPatient.doctor}</p>
                                    </div>
                                    <div className="p-4 rounded-xl border border-gray-100 bg-white">
                                        <p className="text-xs text-gray-400 uppercase font-bold mb-1">Transazione Blockchain</p>
                                        <p className="font-mono text-xs text-blue-600 break-all underline cursor-pointer">{unlockedPatient.tx}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* --- VISTA: CRONOLOGIA --- */}
                {view === 'history' && (
                    <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden w-full animate-in fade-in duration-500">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                <Clock size={24} className="text-purple-500" /> Registro Immutabile
                            </h2>
                            <button onClick={fetchHistory} className={`p-2 text-purple-500 hover:bg-purple-50 rounded-full transition ${isRefreshingHistory ? 'animate-spin' : ''}`}>
                                <RefreshCw size={20} />
                            </button>
                        </div>

                        <div className="overflow-x-auto w-full">
                            <table className="w-full text-left min-w-full">
                                <thead className="bg-gray-50 text-gray-500 border-b border-gray-100">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold text-sm whitespace-nowrap">Data</th>
                                        <th className="px-6 py-4 font-semibold text-sm">Medico (ZK Hash)</th>
                                        <th className="px-6 py-4 font-semibold text-sm">Paziente</th>
                                        <th className="px-6 py-4 font-semibold text-sm text-right">Esito</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {history.length === 0 ? (
                                        <tr><td colSpan="4" className="p-8 text-center text-gray-400">Nessun log presente.</td></tr>
                                    ) : (
                                        history.map((log, i) => (
                                            <tr key={i} className="hover:bg-gray-50 transition">
                                                <td className="px-6 py-4 text-gray-600 font-medium whitespace-nowrap">{formatTimestamp(log.timestamp)}</td>
                                                <td className="px-6 py-4 font-mono text-xs text-gray-400">{log.doctorZkId ? log.doctorZkId.substring(0, 20) + '...' : '-'}</td>
                                                <td className="px-6 py-4 font-bold text-gray-800 whitespace-nowrap">ID {formatPatientId(log.pazienteId)}</td>
                                                <td className="px-6 py-4 text-right whitespace-nowrap">
                                                    <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold">
                                                        <CheckCircle size={12} /> Autorizzato
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default DashboardUI;