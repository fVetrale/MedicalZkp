// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DoctorRegistry {
    struct Doctor {
        address walletAddress;   // Il wallet fisico del dottore
        uint256 zkId;            // L'hash Poseidon
        string specializzazione;
        bool isAuthorized;
    }

    mapping(address => Doctor) public doctorsByWallet;
    mapping(uint256 => bool) public authorizedZkIds; // Fondamentale per la ZKP

    address public owner;

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Non sei l'amministratore");
        _;
    }

    function registerDoctor(
        address _doctorAddress, 
        uint256 _zkId, 
        string memory _specializzazione
    ) public onlyOwner(){
        require(msg.sender == owner, "Non sei l'amministratore");
        
        doctorsByWallet[_doctorAddress] = Doctor({
            walletAddress: _doctorAddress,
            zkId: _zkId,
            specializzazione: _specializzazione,
            isAuthorized: true
        });

        authorizedZkIds[_zkId] = true; // Autorizziamo lo ZK-ID
    }

    function revokeDoctor(uint256 _zkId) public {
        require(msg.sender == owner, "Non sei l'amministratore");
        authorizedZkIds[_zkId] = false;
    }

    function isZkIdAuthorized(uint256 _zkId) public view returns (bool) {
        return authorizedZkIds[_zkId];
    }
}