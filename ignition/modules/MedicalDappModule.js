import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const MedicalDappModule = buildModule("MedicalDappModule", (m) => {

  // 1. Deploy del DoctorRegistry
  const doctorRegistry = m.contract("DoctorRegistry");

  // 2. Deploy del PatientRegistry
  const patientRegistry = m.contract("PatientRegistry");

  // 3. Deploy dell'AccessTracker
  // Il costruttore richiede ENTRAMBI gli indirizzi: DoctorRegistry e PatientRegistry
  const accessTracker = m.contract("AccessTracker", [
    doctorRegistry,  // Primo parametro: indirizzo DoctorRegistry
    patientRegistry  // Secondo parametro: indirizzo PatientRegistry
  ]);

  // Ritorna tutte le istanze deployate per uso futuro (es. nei test)
  return { doctorRegistry, patientRegistry, accessTracker };
});

export default MedicalDappModule;