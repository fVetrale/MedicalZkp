import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import axios from 'axios';
import { buildPoseidon } from "circomlibjs";
import DashboardUI from './DashboardUI';
import { groth16 } from 'snarkjs';

const API_BASE = "http://localhost:3000/api";

function App() {
  const [account, setAccount] = useState(null);
  const [view, setView] = useState('home');
  const [history, setHistory] = useState([]);
  const [patientsList, setPatientsList] = useState([]);
  const [unlockedPatient, setUnlockedPatient] = useState(null);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [isRefreshingHistory, setIsRefreshingHistory] = useState(false);

  const connectWallet = async () => {
    if (!window.ethereum) return alert("Installa MetaMask!");
    try {
      await window.ethereum.request({ method: "wallet_requestPermissions", params: [{ eth_accounts: {} }] });
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts.length > 0) { setAccount(accounts[0]); setView('home'); }
    } catch (err) { console.log("Connessione annullata."); }
  };

  const disconnect = () => { setAccount(null); setView('home'); setUnlockedPatient(null); };

  useEffect(() => { if (account) { fetchPatients(); fetchHistory(); } }, [account]);

  // API LISTA PAZIENTI 
  const fetchPatients = async () => {
    try {
      setLoadingPatients(true);
      const response = await axios.get(`${API_BASE}/patients`);
      if (response.data.success) setPatientsList(response.data.patients);
    } catch (error) { console.error("Errore fetch pazienti:", error); }
    finally { setLoadingPatients(false); }
  };

  //API CRONOLOGIA 
  const fetchHistory = async () => {
    setIsRefreshingHistory(true);
    try {
      const res = await axios.get(`${API_BASE}/access/history`);
      setHistory(res.data.sort((a, b) => Number(b.timestamp) - Number(a.timestamp)));
    } catch (err) { console.error("Errore history:", err); }
    finally { setIsRefreshingHistory(false); }
  };

  //ACCESSO ZK
  const handleAccess = async (hexId) => {
    const patientIdReadable = hexId ? (hexId.toString().startsWith('0x') ? parseInt(hexId, 16) : hexId).toString() : "0";
    setProcessingId(hexId);

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const message = "Autorizzo la creazione della mia identità medica ZK";
      const signature = await signer.signMessage(message);

      // Calcolo Identità ZK (Poseidon Hash)
      const poseidon = await buildPoseidon();
      const secretHash = ethers.keccak256(signature);
      const secretBigInt = BigInt(secretHash);
      const zkIdField = poseidon.F.toObject(poseidon([secretBigInt]));
      const doctorZkId = zkIdField.toString();

      console.log("🔐 ID ZK Generato dal Wallet:", doctorZkId);
      console.log("⏳ Generazione Proof...");

      const inputs = { secret: secretBigInt.toString(), doctorId: doctorZkId };
      
      const { proof, publicSignals } = await groth16.fullProve(inputs, "/auth.wasm", "/auth_final.zkey");

      const accessResponse = await axios.post(`${API_BASE}/access/log`, {
        proof,
        publicSignals,
        patientId: patientIdReadable,
        modifiche: "Accesso Cartella (Web ZK)"
      });

      const dataResponse = await axios.get(`${API_BASE}/patients/${patientIdReadable}`);

      if (dataResponse.data.success) {
        
        alert(`✅ ACCESSO RIUSCITO!\n\nMedico Identificato (ZK-ID):\n${doctorZkId.substring(0, 20)}...\n\nI dati sono stati decriptati e sono pronti.`);

        setUnlockedPatient({
          id: patientIdReadable,
          dati: dataResponse.data.metadata,
          tx: accessResponse.data.tx,
          doctor: doctorZkId
        });
        setView('record');
        fetchHistory();
      }

    } catch (err) {
      console.error("ERRORE ACCESSO:", err);
      const msg = err.response?.data?.error || "Verifica ZK o Blockchain fallita.";
      alert(`❌ ACCESSO NEGATO: ${msg}`);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <DashboardUI
      account={account} view={view} setView={setView}
      patientsList={patientsList} history={history}
      unlockedPatient={unlockedPatient} connectWallet={connectWallet}
      disconnect={disconnect} handleAccess={handleAccess}
      fetchPatients={fetchPatients} fetchHistory={fetchHistory}
      loadingPatients={loadingPatients} processingId={processingId}
      isRefreshingHistory={isRefreshingHistory}
    />
  );
}

export default App;