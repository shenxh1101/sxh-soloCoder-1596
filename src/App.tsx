import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import SidebarLayout from '@/components/Layout/SidebarLayout';
import Dashboard from '@/pages/Dashboard';
import SupplierList from '@/pages/SupplierList';
import SupplierDetail from '@/pages/SupplierDetail';
import SupplierForm from '@/pages/SupplierForm';
import ContractList from '@/pages/ContractList';
import ContractDetail from '@/pages/ContractDetail';
import ContractForm from '@/pages/ContractForm';
import { useSupplierStore } from '@/store/useSupplierStore';
import { useContractStore } from '@/store/useContractStore';

function App() {
  const initSupplierData = useSupplierStore((state) => state.initData);
  const initContractData = useContractStore((state) => state.initData);

  useEffect(() => {
    initSupplierData();
    initContractData();
  }, [initSupplierData, initContractData]);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route element={<SidebarLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/suppliers" element={<SupplierList />} />
          <Route path="/suppliers/new" element={<SupplierForm />} />
          <Route path="/suppliers/:id" element={<SupplierDetail />} />
          <Route path="/suppliers/:id/edit" element={<SupplierForm />} />
          <Route path="/contracts" element={<ContractList />} />
          <Route path="/contracts/new" element={<ContractForm />} />
          <Route path="/contracts/:id" element={<ContractDetail />} />
          <Route path="/contracts/:id/edit" element={<ContractForm />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
