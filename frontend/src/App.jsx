import React, { useState, useCallback } from 'react';
import { api } from './services/api';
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
import LoginView from './components/views/LoginView';

import XmlSoapModal from './components/modals/XmlSoapModal';
import NuevoReclamoModal from './components/modals/NuevoReclamoModal';
import ClienteModal from './components/modals/ClienteModal';
import DetalleEntidadModal from './components/modals/DetalleEntidadModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [xmlModal, setXmlModal] = useState({ open: false, payload: '' });
  const [reclamoModal, setReclamoModal] = useState({ open: false, dni: '', ref: '', servicio: 'Pasajes - Cruzero Suite' });
  const [clienteModal, setClienteModal] = useState({ open: false, clienteEdit: null });
  const [detailModal, setDetailModal] = useState({ open: false, type: null, loading: false, error: '', data: null });

  const { toast, showToast, dismissToast } = useToast();
  const { token, user, isAuthenticated, authenticating, login, loginAs, logout, toggleRole } = useAuth(showToast);
  const crm = useCrmData({ token, user, showToast });

  const handleLogout = useCallback(() => {
    setActiveTab('dashboard');
    setMobileMenuOpen(false);
    logout();
  }, [logout]);

  const handleOpenXml = useCallback((payload) => {
    setXmlModal({ open: true, payload });
  }, []);

  // Consultas rápidas en ventana modal (sin saltar de sección)
  const openBoletoModal = useCallback(async (nroBoleto) => {
    setDetailModal({ open: true, type: 'boleto', loading: true, error: '', data: null });
    try {
      const { ok, data } = await api.getBoleto(nroBoleto);
      if (ok) {
        setDetailModal({ open: true, type: 'boleto', loading: false, error: '', data });
      } else {
        setDetailModal({ open: true, type: 'boleto', loading: false, error: data?.mensaje || `Boleto ${nroBoleto} no encontrado.`, data: null });
      }
    } catch {
      setDetailModal({ open: true, type: 'boleto', loading: false, error: 'No se pudo consultar el servicio de pasajes.', data: null });
    }
  }, []);

  const openGuiaModal = useCallback(async (nroGuia) => {
    setDetailModal({ open: true, type: 'guia', loading: true, error: '', data: null });
    try {
      const { ok, data } = await api.getGuiaCargo(nroGuia);
      if (ok) {
        setDetailModal({ open: true, type: 'guia', loading: false, error: '', data });
      } else {
        setDetailModal({ open: true, type: 'guia', loading: false, error: data?.mensaje || `Guía ${nroGuia} no encontrada.`, data: null });
      }
    } catch {
      setDetailModal({ open: true, type: 'guia', loading: false, error: 'No se pudo consultar el servicio de Cargo.', data: null });
    }
  }, []);

  const openClienteModal = useCallback(async (dni) => {
    setDetailModal({ open: true, type: 'cliente', loading: true, error: '', data: null });
    try {
      const { ok, data } = await api.getCliente(dni);
      if (ok) {
        setDetailModal({ open: true, type: 'cliente', loading: false, error: '', data });
      } else {
        setDetailModal({ open: true, type: 'cliente', loading: false, error: data?.mensaje || `Cliente ${dni} no registrado.`, data: null });
      }
    } catch {
      setDetailModal({ open: true, type: 'cliente', loading: false, error: 'No se pudo consultar el Padrón Único.', data: null });
    }
  }, []);

  const openCasoModal = useCallback((caso) => {
    setDetailModal({ open: true, type: 'caso', loading: false, error: '', data: caso });
  }, []);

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

  // Búsqueda global inteligente: abre directamente el detalle en modal sin sacar al usuario de su sección
  const handleGlobalSearch = useCallback((raw) => {
    const q = raw.trim().toUpperCase();
    if (q.startsWith('BOL-')) {
      openBoletoModal(q);
    } else if (q.startsWith('GUIA-')) {
      openGuiaModal(q);
    } else if (q.startsWith('CASO-')) {
      const found = crm.casos.find(c => c.id_caso.toUpperCase() === q);
      if (found) {
        openCasoModal(found);
      } else {
        setDetailModal({ open: true, type: 'caso', loading: false, error: `No se encontró el expediente ${q}.`, data: null });
      }
    } else {
      openClienteModal(raw.trim());
    }
  }, [crm.casos, openBoletoModal, openGuiaModal, openCasoModal, openClienteModal]);

  if (!isAuthenticated) {
    return (
      <>
        <LoginView onLogin={login} authenticating={authenticating} />
        <ToastContainer toast={toast} onDismiss={dismissToast} />
      </>
    );
  }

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
          onLogout={handleLogout}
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
              onOpenCaso={openCasoModal}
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
              onSelectBoleto={openBoletoModal}
              onSelectGuia={openGuiaModal}
              onOpenCaso={openCasoModal}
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
              onVerCliente={openClienteModal}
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

      <DetalleEntidadModal
        open={detailModal.open}
        type={detailModal.type}
        loading={detailModal.loading}
        error={detailModal.error}
        data={detailModal.data}
        onClose={() => setDetailModal(prev => ({ ...prev, open: false }))}
        onOpenXml={handleOpenXml}
      />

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
