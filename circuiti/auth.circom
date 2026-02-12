pragma circom 2.0.0;

//  Poseidon: un hash progettato per essere veloce nelle ZKP
include "node_modules/circomlib/circuits/poseidon.circom";

template IdentityAuth() {
    // Il segreto del medico (es. un numero casuale molto grande)
    signal  input secret;
    
    // L'ID che vedremo sulla blockchain
    signal  input doctorId;

    component hasher = Poseidon(1);
    hasher.inputs[0] <== secret;

    // Vincolo: l'hash deve corrispondere all'ID pubblico
    // Se questa equazione non è soddisfatta, la prova non verrà generata
    doctorId === hasher.out;
}

component main {public [doctorId]} = IdentityAuth();