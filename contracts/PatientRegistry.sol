// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract PatientRegistry {
    struct Patient {
        bytes32 patientId;
        string cartellaClinica;
        bool exist;
    }

    mapping(bytes32 => Patient) public patients;
    address public owner;
    bytes32[] public patientList;

    constructor() {
        owner = msg.sender; 
    }   

    modifier onlyOwner() {
        require(msg.sender == owner, "Non sei l'amministratore");
        _;
    }

    function addPatient(bytes32 _patientId, string memory _cartellaClinica) public onlyOwner {
        require(!patients[_patientId].exist, "Paziente gia presente");
        
        patients[_patientId] = Patient({
            patientId: _patientId,
            cartellaClinica: _cartellaClinica,
            exist: true
        });
        patientList.push(_patientId);
    }

    function isValidPatient(bytes32 _patientId) public view returns (bool) {
        return patients[_patientId].exist;
    }

    function getAllPatients() public view returns (bytes32[] memory) {
        return patientList;
    }
}