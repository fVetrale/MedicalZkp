const { buildPoseidon } = require("circomlibjs");

async function run() {
    // 1. Inizializza il motore Poseidon (asincrono)
    const poseidon = await buildPoseidon();

    // 2. Sostituisci con il tuo segreto (numero intero)
    const secret = 1; 

    // 3. Calcola l'hash
    // Poseidon accetta un array di input
    const hash = poseidon([secret]);

    // 4. Converti il risultato dal campo finito a una stringa numerica
    const hashStr = poseidon.F.toString(hash);

    console.log("------------------------------------------");
    console.log("✅ Segreto Medico:", secret);
    console.log("✅ DoctorId (da mettere in input.json):");
    console.log(hashStr);
    console.log("------------------------------------------");
}

run().catch(console.error);