// hardhat.config.js
import "@nomicfoundation/hardhat-toolbox";

/** @type {import('hardhat/config').HardhatUserConfig} */
const config = {
  // Configurazione Solidity con optimizer
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    // Rete Firefly locale (configurazione predefinita)
    firefly: {
      url: "http://127.0.0.1:5100",  // Endpoint RPC di Firefly
      chainId: 2021,                  // ChainID di Firefly
      accounts: [
        "0xe5434463e81386cbb41cdc8572efca40dae0ff6c386729fa9ab7804aa03d1c73"  // Chiave privata del membro 0 (pre-finanziato)
      ],
      gasPrice: "auto",
      gas: "auto",
      timeout: 60000
    },
    // localhost e hardhat sono inclusi di default
  }
};

export default config;