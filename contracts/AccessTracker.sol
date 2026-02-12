// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./DoctorRegistry.sol";
import "./PatientRegistry.sol";

interface IVerifier {
    function verifyProof(
        uint[2] calldata _pA,
        uint[2][2] calldata _pB,
        uint[2] calldata _pC,
        uint[1] calldata _pubSignals
    ) external view returns (bool);
}

contract AccessTracker {

    struct AccessRecord {
        uint256 doctorZkId; // L'identità anonima del medico
        bytes32 pazienteId;
        uint256 timestamp;
        string modifiche;
    }

    event AccessLogged(
        uint256 indexed _doctorZkId, 
        bytes32 indexed _pazienteId, 
        uint256 _timeStamp, 
        string _modifiche
    );

    AccessRecord[] public accessHistory;
    DoctorRegistry public doctorRegistry;
    PatientRegistry public patientRegistry;
    IVerifier public verifier;

    constructor(
        address _doctorRegistryAddress, 
        address _patientRegistryAddress,
        address _verifierAddress
    ) {
        doctorRegistry = DoctorRegistry(_doctorRegistryAddress);
        patientRegistry = PatientRegistry(_patientRegistryAddress);
        verifier = IVerifier(_verifierAddress);
    }

    function logAccess(uint[2] calldata _pA,uint[2][2] calldata _pB,uint[2] calldata _pC,uint[1] calldata _pubSignals,bytes32 _pazienteId, string memory _modifiche) public {
        require(verifier.verifyProof(_pA, _pB, _pC, _pubSignals), "ZKP: Prova non valida");

        uint256 doctorZkId = _pubSignals[0];
      
        require(doctorRegistry.isZkIdAuthorized(doctorZkId), "Dottore (ZK-ID) non autorizzato");
        
        require(patientRegistry.isValidPatient(_pazienteId), "Paziente non valido");

        AccessRecord memory newAccess = AccessRecord({
            doctorZkId: doctorZkId,
            pazienteId: _pazienteId,
            timestamp: block.timestamp,
            modifiche: _modifiche
        });
    
        accessHistory.push(newAccess);

        emit AccessLogged(doctorZkId, _pazienteId, block.timestamp, _modifiche);
    }

    function getAccessHistory() public view returns (AccessRecord[] memory) {
    return accessHistory;
}
}