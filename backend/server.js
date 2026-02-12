require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const snarkjs = require('snarkjs');
const fs = require('fs');
const path = require('path');
const { ethers } = require('ethers');

const app = express();
app.use(cors());
app.use(express.json());

const { 
    PORT = 3000,
    FIREFLY_BASE_URL,
    ADDR_DOCTOR_REGISTRY,
    ADDR_PATIENT_REGISTRY
} = process.env;

if (!ADDR_DOCTOR_REGISTRY || !ADDR_PATIENT_REGISTRY) {
    console.error("❌ ERRORE CRITICO: Variabili indirizzi mancanti nel file .env");
    process.exit(1);
}

const NAMESPACE = 'default';
const RPC_URL = "http://127.0.0.1:5100"; 

//CONFIGURAZIONE BLOCKCHAIN 

const provider = ethers.providers 
    ? new ethers.providers.JsonRpcProvider(RPC_URL)
    : new ethers.JsonRpcProvider(RPC_URL);          

const DOCTOR_ABI = ["function isZkIdAuthorized(uint256) view returns (bool)"];
const PATIENT_ABI = ["function isValidPatient(bytes32) view returns (bool)"];

const doctorContract = new ethers.Contract(ADDR_DOCTOR_REGISTRY, DOCTOR_ABI, provider);
const patientContract = new ethers.Contract(ADDR_PATIENT_REGISTRY, PATIENT_ABI, provider);

// ZKP Key
const verificationKey = JSON.parse(fs.readFileSync(path.join(__dirname, 'verification_key.json'), 'utf-8'));

async function fetchDataValue(dataId) {
    try {
        const response = await axios.get(`${FIREFLY_BASE_URL}/data/${dataId}`);
        return response.data.value;
    } catch (err) { return null; }
}

// Convertitore ID: Gestisce stringhe e Hex per bytes32
const formatBytes32 = (id) => {
    try {
        if (id.startsWith('0x')) return id;
        return ethers.encodeBytes32String(id.toString()); 
    } catch (e) { return id; }
};


//LISTA PAZIENTI
app.get('/api/patients', async (req, res) => {
    try {
        const response = await axios.get(`${FIREFLY_BASE_URL}/messages?limit=100`);
        const patients = [];
        for (const msg of response.data) {
            if (msg.data && msg.data[0]?.id) {
                const value = await fetchDataValue(msg.data[0].id);
                if (value && value.patientId) patients.push(value.patientId);
            }
        }
        res.json({ success: true, patients: [...new Set(patients)] });
    } catch (error) {
        console.error("Errore fetch pazienti:", error.message);
        res.json({ success: false, patients: [] });
    }
});
// DETTAGLIO PAZIENTE
app.get('/api/patients/:id', async (req, res) => {
    const targetId = req.params.id;
    try {
        const response = await axios.get(`${FIREFLY_BASE_URL}/messages?limit=100`);
        
        for (const msg of response.data) {
            if (msg.data && msg.data[0]?.id) {
                const value = await fetchDataValue(msg.data[0].id);
                
                const isTarget = value && (value.patientId == targetId || parseInt(value.patientId) == parseInt(targetId));
                
                const isNotLog = value.type !== "AccessLog";

                if (isTarget && isNotLog) {
                    
                    console.log(`\n📦 CARTELLE CLINICA TROVATA PER ID ${targetId}:`);
                    const datiReali = value.cartellaClinica || value.metadata || value.dati || "Dati presenti ma campo sconosciuto";
                    
                    return res.json({ success: true, metadata: datiReali });
                }
            }
        }
        res.status(404).json({ success: false, error: "Cartella clinica non trovata" });
    } catch (error) { 
        console.error("Errore:", error);
        res.status(500).json({ success: false }); 
    }
});

// LOG ACCESS 
app.post('/api/access/log', async (req, res) => {
    const { proof, publicSignals, patientId, modifiche } = req.body;
    
    try {
        //Verifica Matematica (SnarkJS)
        const isValid = await snarkjs.groth16.verify(verificationKey, publicSignals, proof);
        if (!isValid) {
            console.log("❌ ZKP Matematica Fallita");
            return res.status(401).json({ success: false, error: "Prova ZK non valida matematicamente" });
        }

        const doctorZkId = publicSignals[0];
        console.log(`🔎 Verifica Medico ZK-ID: ${doctorZkId}`);

        // Verifica Blockchain 
        const isAuthorized = await doctorContract.isZkIdAuthorized(doctorZkId);
        
        if (!isAuthorized) {
            console.log(`❌ Medico non autorizzato sul contratto ${ADDR_DOCTOR_REGISTRY}`);
            return res.status(403).json({ success: false, error: "Identità non autorizzata su Blockchain" });
        }

        console.log("✅ Medico Autorizzato! Registro su FireFly...");

        // 3. Scrittura Log su FireFly, restituisco hash transazione e i dati loggati vanno in ipf di FireFly
        const response = await axios.post(`${FIREFLY_BASE_URL}/messages/broadcast`, {
            data: [{
                value: {
                    type: "AccessLog",
                    doctorZkId,
                    patientId,
                    modifiche,
                    timestamp: Date.now()
                }
            }],
            header: { tag: "AccessTracker" }
        });
        
        res.json({ success: true, tx: response.data.header.id });

    } catch (error) {
        console.error("🔥 ERRORE SERVER:", error);
        res.status(500).json({ success: false, error: "Errore interno del server" });
    }
});

// STORICO ACCESSI
app.get('/api/access/history', async (req, res) => {
    try {
        const response = await axios.get(`${FIREFLY_BASE_URL}/messages?limit=100`);
        const history = [];
        for (const msg of response.data) {
            if (msg.data && msg.data[0]?.id) {
                const value = await fetchDataValue(msg.data[0].id);
                if (value && value.type === "AccessLog") {
                    history.push({ 
                        timestamp: msg.header.created, 
                        doctorZkId: value.doctorZkId, 
                        pazienteId: value.patientId, 
                        modifiche: value.modifiche 
                    });
                }
            }
        }
        res.json(history);
    } catch (error) { res.json([]); }
});

app.listen(PORT, () => console.log(`🚀 Backend avviato su porta ${PORT}`));