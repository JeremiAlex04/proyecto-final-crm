import React, { useState, useCallback } from 'react';
import { useToast } from './hooks/useToast';
import { useAuth } from './hooks/useAuth';
import { useCrmData } from './hooks/useCrmData';

import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import ToastContainer from './components/layout/ToastContainer';

import DashboardView from './components/views/DashboardView';
import Padron360View from './components/views/Padron360View';
import ReprogramacionSoaView from './components/views/ReprogramacionSoaView';
import CargoView from './components/views/CargoView';
import ReclamosSlaView from './components/views/ReclamosSlaView';
import CircuitBreakerView from './components/views/CircuitBreakerView';
import AuditoriaView from './components/views/AuditoriaView';

import XmlSoapModal from './components/modals/XmlSoapModal';
import NuevoReclamoModal from './components/modals/NuevoReclamoModal';
import ClienteModal from './components/modals/ClienteModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [xmlModal, setXmlModal] = useState({ open: false, payload: '' });
  const [reclamoModal, setReclamoModal] = useState({ open: false, dni: '', ref: '', servicio: 'Pasajes - Cruzero Suite' });
  const [clienteModal, setClienteModal] = useState({ open: false, clienteEdit: null });

  const { toast, showToast, dismissToast } = useToast();
  const { token, user, authenticating, loginAs, toggleRole } = useAuth(showToast);
  const crm = useCrmData({ token, user, showToast });

  const handleOpenXml = useCallback((payload) => {
    setXmlModal({ open: true, payload });
  }, []);

  const handleSelectBoletoFromPadron = useCallback((nroBoleto) => {
    crm.fetchBoleto(nroBoleto);
    setActiveTab('simulador-soa');
  }, [crm]);

  const handleSelectGuiaFromPadron = useCallback((nroGuia) => {
    crm.fetchGuiaCargo(nroGuia);
    setActiveTab('cargo');
  }, [crm]);

  const handleOpenCasoFromDashboard = useCallback((caso) => {
    crm.setSelectedCaso(caso);
    crm.setDeleteBlockedAlert(null);
    setActiveTab('reclamos-sla');
  }, [crm]);

  const handleVerClienteFromBoleto = useCallback((dni) => {
    crm.fetchCliente(dni);
    setActiveTab('padron');
  }, [crm]);

  const handleReenviarConstancia = useCallback((boleto) => {
    showToast(
      'success',
      'Constancia e-ticket enviada',
      `Se reenvió el boleto ${boleto.nro_boleto} (${boleto.asiento}) al pasajero ${boleto.nombre_pasajero} vía correo y BOT AVI.`
    );
  }, [showToast]);

  const handleCrearReclamoDesdeBoleto = useCallback((boleto) => {
    const serv = (boleto.servicio || '').includes('Plus') ? 'Pasajes - Cruzero Plus' : 'Pasajes - Cruzero Suite';
    setReclamoModal({
      open: true,
      dni: boleto.dni_pasajero || '44892103',
      ref: boleto.nro_boleto || '',
      servicio: serv
    });
  }, []);

  // Búsqueda global inteligente (DNI, Boleto, Guía o Caso)
  const handleGlobalSearch = useCallback((raw) => {
    const q = raw.trim().toUpperCase();
    if (q.startsWith('BOL-')) {
      crm.fetchBoleto(q);
      setActiveTab('simulador-soa');
    } else if (q.startsWith('GUIA-')) {
      crm.fetchGuiaCargo(q);
      setActiveTab('cargo');
    } else if (q.startsWith('CASO-')) {
      const found = crm.casos.find(c => c.id_caso.toUpperCase() === q);
      if (found) crm.setSelectedCaso(found);
      setActiveTab('reclamos-sla');
    } else {
      crm.fetchCliente(raw.trim());
      setActiveTab('padron');
    }
  }, [crm]);

  return (
    <div className="min-h-screen bg-cds-surface flex font-sans text-slate-800">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        totalCasos={crm.kpis.totalCasos}
        rojosCount={crm.kpis.rojos}
        circuitBreakerActive={crm.circuitBreaker.active}
        health={crm.health}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          activeTab={activeTab}
          user={user}
          token={token}
          authenticating={authenticating}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onToggleRole={toggleRole}
          onGlobalSearch={handleGlobalSearch}
          onOpenNewReclamo={() => setReclamoModal({ open: true, dni: crm.cliente?.dni || '44892103', ref: '', servicio: 'Pasajes - Cruzero Suite' })}
        />

        <main className="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-10 py-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              kpis={crm.kpis}
              casos={crm.casos}
              circuitBreaker={crm.circuitBreaker}
              onNavigate={setActiveTab}
              onOpenCaso={handleOpenCasoFromDashboard}
            />
          )}

          {activeTab === 'padron' && (
            <Padron360View
              clientesLista={crm.clientesLista}
              loadingClientesLista={crm.loadingClientesLista}
              cliente={crm.cliente}
              loadingCliente={crm.loadingCliente}
              savingInteraccion={crm.savingInteraccion}
              onSearchCliente={crm.fetchCliente}
              onOpenNewCliente={() => setClienteModal({ open: true, clienteEdit: null })}
              onOpenEditCliente={(cli) => setClienteModal({ open: true, clienteEdit: cli })}
              onRegistrarInteraccion={crm.registrarInteraccion}
              onSelectBoleto={handleSelectBoletoFromPadron}
              onSelectGuia={handleSelectGuiaFromPadron}
              onOpenCaso={handleOpenCasoFromDashboard}
              onOpenNewReclamo={() => setReclamoModal({ open: true, dni: crm.cliente?.dni || '44892103', ref: '', servicio: 'Pasajes - Cruzero Suite' })}
            />
          )}

          {activeTab === 'simulador-soa' && (
            <ReprogramacionSoaView
              selectedBoleto={crm.selectedBoleto}
              boletoInfo={crm.boletoInfo}
              loadingBoleto={crm.loadingBoleto}
              processingReprog={crm.processingReprog}
              reprogResult={crm.reprogResult}
              onSelectBoleto={crm.fetchBoleto}
              onReprogramar={crm.ejecutarReprogramacion}
              onOpenXml={handleOpenXml}
              onVerCliente={handleVerClienteFromBoleto}
              onCrearReclamoBoleto={handleCrearReclamoDesdeBoleto}
              onReenviarConstancia={handleReenviarConstancia}
            />
          )}

          {activeTab === 'cargo' && (
            <CargoView
              selectedGuia={crm.selectedGuia}
              guiaInfo={crm.guiaInfo}
              loadingGuia={crm.loadingGuia}
              onSelectGuia={crm.fetchGuiaCargo}
              onOpenXml={handleOpenXml}
            />
          )}

          {activeTab === 'reclamos-sla' && (
            <ReclamosSlaView
              casos={crm.casos}
              loadingCasos={crm.loadingCasos}
              selectedCaso={crm.selectedCaso}
              deleteBlockedAlert={crm.deleteBlockedAlert}
              csatStats={crm.csatStats}
              savingCsat={crm.savingCsat}
              savingTransicion={crm.savingTransicion}
              savingNota={crm.savingNota}
              onSelectCaso={(c) => {
                crm.setSelectedCaso(c);
                crm.setDeleteBlockedAlert(null);
              }}
              onTransicionarCaso={crm.transicionarCaso}
              onAgregarNotaCaso={crm.agregarNotaCaso}
              onIntentarEliminar={crm.intentarEliminarCaso}
              onRegistrarCsat={crm.registrarCsat}
              onOpenNewReclamo={() => setReclamoModal({ open: true, dni: crm.cliente?.dni || '44892103', ref: '', servicio: 'Pasajes - Cruzero Suite' })}
            />
          )}

          {activeTab === 'circuit-breaker' && (
            <CircuitBreakerView
              health={crm.health}
              circuitBreaker={crm.circuitBreaker}
              toggling={crm.togglingCb}
              onToggle={crm.toggleCircuitBreaker}
            />
          )}

          {activeTab === 'auditoria' && (
            <AuditoriaView
              logs={crm.auditoriaLogs}
              loading={crm.loadingAuditoria}
              error={crm.auditoriaError}
              onLoginSupervisor={() => loginAs('supervisor')}
              onRefresh={() => crm.fetchAuditoria(token)}
            />
          )}
        </main>
      </div>

      <ToastContainer toast={toast} onDismiss={dismissToast} />

      <XmlSoapModal
        open={xmlModal.open}
        xmlPayload={xmlModal.payload}
        onClose={() => setXmlModal({ open: false, payload: '' })}
      />

      <NuevoReclamoModal
        open={reclamoModal.open}
        defaultDni={reclamoModal.dni || crm.cliente?.dni || '44892103'}
        defaultRef={reclamoModal.ref}
        defaultServicio={reclamoModal.servicio}
        onClose={() => setReclamoModal(prev => ({ ...prev, open: false }))}
        onSubmit={crm.crearReclamo}
      />

      <ClienteModal
        open={clienteModal.open}
        clienteEdit={clienteModal.clienteEdit}
        onClose={() => setClienteModal({ open: false, clienteEdit: null })}
        onSave={crm.guardarCliente}
      />
    </div>
  );
}
