# 🏥 Medical Access - ZK-Proof Medical DApp

Sistema decentralizzato per la gestione sicura degli accessi alle cartelle cliniche utilizzando **Zero-Knowledge Proofs** e blockchain.

## 🎯 Caratteristiche

- **Autenticazione Zero-Knowledge**: I medici accedono ai dati clinici senza rivelare la propria identità
- **Blockchain Immutabile**: Tutti gli accessi sono registrati su Firefly blockchain
- **Privacy Garantita**: Proof crittografiche Groth16 con hash Poseidon
- **Dashboard Moderna**: Interfaccia React con Tailwind CSS

## 🛠️ Tech Stack

### Smart Contracts
- Solidity 0.8.20
- Hardhat
- Firefly Blockchain (ChainID 2021)

### Backend
- Node.js + Express
- SnarkJS (Zero-Knowledge Proofs)
- Axios per integrazione Firefly API

### Frontend
- React 19 + Vite
- Ethers.js v6
- Tailwind CSS
- Circomlibjs (Poseidon Hash)

### Circuiti ZK
- Circom
- Groth16 Proof System

## 📦 Struttura Progetto

```
MedicalAccess/
├── contracts/          # Smart contracts Solidity
│   ├── AccessTracker.sol
│   ├── DoctorRegistry.sol
│   ├── PatientRegistry.sol
│   └── verifier.sol
├── backend/            # Server Express
│   └── server.js
├── frontend/           # React App
│   └── src/
│       ├── App.jsx
│       └── DashboardUI.jsx
├── circuiti/           # Circuiti Circom ZK
└── ignition/           # Hardhat Ignition deploy
```

## 🚀 Setup e Avvio

### 1. Installazione Dipendenze

```bash
# Root (Hardhat)
npm install

# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### 2. Configurazione Backend

Crea `backend/.env`:
```env
FIREFLY_BASE_URL=http://127.0.0.1:5000
ADDR_PATIENT_REGISTRY=0x...
ADDR_DOCTOR_REGISTRY=0x...
PORT=3000
```

### 3. Deploy Contratti

```bash
# Deploy su Firefly locale
npx hardhat ignition deploy ./ignition/modules/MedicalDappModule.js --network firefly
```

### 4. Avvio Applicazione

```bash
# Terminal 1 - Backend
cd backend
node server.js

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## 🔐 Come Funziona

1. **Medico si connette** con MetaMask
2. **Firma un messaggio** per generare il proprio ZK-ID anonimo
3. **Seleziona un paziente** dalla dashboard
4. Il sistema **genera una proof ZK** che dimostra che il medico è autorizzato
5. Il backend **verifica la proof** e controlla l'autorizzazione on-chain
6. Se valido, l'accesso viene **registrato tramite Firefly**
7. La **cartella clinica viene sbloccata**

## 📝 Smart Contracts

- **DoctorRegistry**: Gestisce i medici autorizzati e i loro ZK-ID
- **PatientRegistry**: Registro pazienti con hash identificativi
- **AccessTracker**: Contratto per la verifica e log su blockchain (utilizzato anche per verifica off-chain)
- **Verifier**: Contratto auto-generato da Circom per la verifica Groth16

## 🔧 Comandi Utili

```bash
# Compilare contratti
npx hardhat compile

# Test
npx hardhat test

# Pulire cache
npx hardhat clean
```

## 📄 Licenza

MIT
