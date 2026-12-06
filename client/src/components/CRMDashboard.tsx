import { useState, useCallback, useEffect } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import type { Booking } from "@shared/schema";

// Import modularized CRM components
import {
  AdminLayout,
  CommandPalette,
  DashboardTab,
  CalendarTab,
  BookingsTab,
  CustomersTab,
  InquiriesTab,
  FleetManagement,
  BlogManagement,
  EmployeeManagement,
  TenantAdminTab,
  GalleryManagement,
  GiftCardManagement,
  ShopTab,
  DiscountManagement,
  PricingTab,
  MaintenanceTab,
  InventoryTab,
  AnalyticsTab,
  SeoTab,
  AutopilotTab,
  MetaAdsTab,
  BookingDetailsModal,
  getStatusLabel,
} from "./crm";

interface PaginatedBookingsResponse {
  data: Booking[];
  total: number;
  page: number;
  totalPages: number;
}

interface CRMDashboardProps {
  adminToken: string;
}

const VALID_TABS = [
  "dashboard", "calendar", "bookings", "customers", "inquiries",
  "fleet", "maintenance", "inventory", "analytics", "gallery",
  "giftcards", "shop", "discounts", "blog", "employees", "config",
  "autopilot", "ads",
];

const TAB_REDIRECTS: Record<string, string> = {
  reports: "dashboard",
  seo: "analytics",
  competition: "analytics",
};

export default function CRMDashboard({ adminToken }: CRMDashboardProps) {
  const [location, setLocation] = useLocation();
  const [selectedTimeRange, setSelectedTimeRange] = useState("today");
  const adminRole = sessionStorage.getItem("adminRole") || "admin";
  const adminUsername = sessionStorage.getItem("adminUsername") || "Admin";
  const tenantName = sessionStorage.getItem("tenantName");
  const tenantStatus = sessionStorage.getItem("tenantStatus");
  const trialEndsAt = sessionStorage.getItem("tenantTrialEndsAt");
  const allowedTabsRaw = sessionStorage.getItem("allowedTabs");
  const allowedTabs: string[] | null = allowedTabsRaw ? JSON.parse(allowedTabsRaw) : null;
  const isOwner = adminRole === "owner";

  // Parse tab from URL: supports both /crm/:tab and /:lang/crm/:tab
  const urlSegments = location.split("/").filter(Boolean);
  const crmIndex = urlSegments.indexOf("crm");
  const rawTab = (crmIndex >= 0 && urlSegments[crmIndex + 1]) ? urlSegments[crmIndex + 1] : "dashboard";
  const resolvedTab = TAB_REDIRECTS[rawTab] || rawTab;
  const ownerOnlyTabs = ["employees", "config"];
  const canAccessTab = (tab: string) => {
    if (!VALID_TABS.includes(tab)) return false;
    if (isOwner || allowedTabs === null) return true;
    if (ownerOnlyTabs.includes(tab)) return false;
    return allowedTabs.includes(tab);
  };
  const firstAllowedTab = allowedTabs && allowedTabs.length > 0 ? allowedTabs[0] : "dashboard";
  const selectedTab = canAccessTab(resolvedTab) ? resolvedTab : firstAllowedTab;
  const setSelectedTab = useCallback((tab: string) => setLocation(`/crm/${tab}`), [setLocation]);

  // Booking details modal state
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showBookingDetails, setShowBookingDetails] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);
  const [bookingPrefillData, setBookingPrefillData] = useState<{
    boatId: string;
    startTime: string;
    endTime: string;
    totalHours: number;
  } | null>(null);

  const { toast } = useToast();

  // Dynamic document.title per tab
  // The admin keeps the original pill buttons: ui/button.tsx scopes its squircle shape out via `.crm-scope`
  // (on <body> so portalled dialogs inherit it too).
  useEffect(() => {
    document.body.classList.add("crm-scope");
    return () => document.body.classList.remove("crm-scope");
  }, []);

  useEffect(() => {
    const titles: Record<string, string> = {
      dashboard: "Dashboard",
      calendar: "Calendario",
      bookings: "Reservas",
      customers: "Clientes",
      inquiries: "Peticiones",
      fleet: "Flota",
      maintenance: "Mantenimiento",
      inventory: "Inventario",
      analytics: "SEO",
      gallery: "Galería",
      giftcards: "Tarjetas Regalo",
      discounts: "Descuentos",
      blog: "Blog",
      employees: "Usuarios",
      config: "Configuración",
      autopilot: "Autopilot",
    };
    const prev = document.title;
    document.title = `${titles[selectedTab] || "Dashboard"} — Costa Brava Rent a Boat`;
    return () => { document.title = prev; };
  }, [selectedTab]);

  // Logout handler
  const handleLogout = useCallback(() => {
    fetch("/api/admin/logout", { method: "POST", credentials: "include" }).catch(() => {});
    sessionStorage.removeItem("adminAuthenticated");
    sessionStorage.removeItem("adminRole");
    sessionStorage.removeItem("adminUsername");
    sessionStorage.removeItem("allowedTabs");
    window.location.href = "/";
  }, []);

  // Open WhatsApp chat with customer
  const openWhatsApp = useCallback((phone: string, customerName: string) => {
    const cleanPhone = phone.replace(/[^0-9+]/g, '').replace(/^\+/, '');
    const message = encodeURIComponent(`Hola ${customerName}, le contactamos desde Costa Brava Rent a Boat respecto a su reserva.`);
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
  }, []);

  // Handle new booking button
  const handleNewBooking = useCallback(() => {
    setSelectedBooking(null);
    setBookingPrefillData(null);
    setIsCreatingBooking(true);
    setIsEditing(true);
    setShowBookingDetails(true);
  }, []);

  // Handle new booking with pre-filled data from calendar slot click
  const handleNewBookingWithData = useCallback((data: {
    boatId: string;
    startTime: string;
    endTime: string;
  }) => {
    const start = new Date(data.startTime);
    const end = new Date(data.endTime);
    const totalHours = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60));
    setSelectedBooking(null);
    setBookingPrefillData({
      boatId: data.boatId,
      startTime: data.startTime,
      endTime: data.endTime,
      totalHours: Math.max(1, totalHours),
    });
    setIsCreatingBooking(true);
    setIsEditing(true);
    setShowBookingDetails(true);
  }, []);

  // Handle view booking from dashboard or bookings tab
  const handleViewBooking = useCallback((booking: Booking) => {
    setSelectedBooking(booking);
    setShowBookingDetails(true);
    setIsEditing(false);
    setIsCreatingBooking(false);
  }, []);

  // Handle view booking by ID (from dashboard)
  const handleViewBookingById = useCallback((bookingId: string) => {
    // Fetch the booking data via API
    fetch(`/api/admin/bookings?search=${bookingId}&limit=1`, {
      credentials: "include" as const
    })
      .then(res => res.json())
      .then((result: PaginatedBookingsResponse) => {
        const booking = result.data?.[0];
        if (booking) {
          setSelectedBooking(booking);
          setShowBookingDetails(true);
          setIsEditing(false);
          setIsCreatingBooking(false);
        }
      })
      .catch(() => {
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudo cargar la reserva",
        });
      });
  }, [adminToken, toast]);

  // Handle edit booking by ID (from dashboard)
  const handleEditBookingById = useCallback((bookingId: string) => {
    fetch(`/api/admin/bookings?search=${bookingId}&limit=1`, {
      credentials: "include" as const
    })
      .then(res => res.json())
      .then((result: PaginatedBookingsResponse) => {
        const booking = result.data?.[0];
        if (booking) {
          setSelectedBooking(booking);
          setShowBookingDetails(true);
          setIsEditing(true);
          setIsCreatingBooking(false);
        }
      })
      .catch(() => {
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudo cargar la reserva",
        });
      });
  }, [adminToken, toast]);

  // Handle customer "view bookings" action - switch to bookings tab with search
  const handleViewCustomerBookings = useCallback((phone: string) => {
    setSelectedTab("bookings");
    // The BookingsTab manages its own search state internally,
    // so we switch tab and let the user search manually
  }, [setSelectedTab]);

  // Export bookings to CSV (fetches ALL matching bookings)
  const handleExportCSV = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: '1',
        limit: '10000',
        sortBy: 'startTime',
        sortOrder: 'desc',
      });

      // Fetch bookings and boats in parallel
      const [response, boatsResponse] = await Promise.all([
        fetch(`/api/admin/bookings?${params.toString()}`, {
          credentials: "include" as const
        }),
        fetch('/api/boats'),
      ]);

      const boatsList = boatsResponse.ok ? await boatsResponse.json() : [];
      const boatName = (id: string) =>
        boatsList.find((bt: { id: string; name: string }) => bt.id === id)?.name || id;

      if (!response.ok) {
        throw new Error('Error al obtener reservas para exportar');
      }

      const result: PaginatedBookingsResponse = await response.json();
      const dataToExport = result.data;

      if (dataToExport.length === 0) {
        toast({
          variant: "destructive",
          title: "Sin datos",
          description: "No hay reservas para exportar",
        });
        return;
      }

      const headers = [
        "ID", "Fecha", "Hora Inicio", "Hora Fin", "Cliente", "Apellidos",
        "Teléfono", "Email", "Nacionalidad", "Personas", "Barco",
        "Horas", "Subtotal", "Extras", "Depósito", "Total",
        "Estado Reserva", "Estado Pago", "Fuente", "Notas"
      ];

      const rows = dataToExport.map((b: Booking) => [
        b.id,
        format(new Date(b.bookingDate), 'dd/MM/yyyy'),
        format(new Date(b.startTime), 'dd/MM/yyyy HH:mm'),
        format(new Date(b.endTime), 'dd/MM/yyyy HH:mm'),
        b.customerName,
        b.customerSurname,
        b.customerPhone,
        b.customerEmail || "",
        b.customerNationality,
        b.numberOfPeople,
        boatName(b.boatId),
        b.totalHours,
        b.subtotal,
        b.extrasTotal,
        b.deposit,
        b.totalAmount,
        getStatusLabel(b.bookingStatus),
        b.paymentStatus === 'completed' ? 'Pagado' : b.paymentStatus === 'pending' ? 'Pendiente' : b.paymentStatus,
        b.source,
        (b.notes || "").replace(/"/g, '""'),
      ]);

      const csvContent = [
        headers.join(","),
        ...rows.map((row: (string | number)[]) => row.map((cell: string | number) => `"${cell}"`).join(","))
      ].join("\n");

      const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `reservas_${format(new Date(), 'yyyy-MM-dd')}.csv`;
      link.click();
      URL.revokeObjectURL(url);

      toast({
        title: "Exportación completada",
        description: `${dataToExport.length} reservas exportadas a CSV`,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Error desconocido";
      toast({
        variant: "destructive",
        title: "Error al exportar",
        description: message,
      });
    }
  }, [adminToken, toast]);

  return (
    <>
      <AdminLayout
        selectedTab={selectedTab}
        onTabChange={setSelectedTab}
        adminRole={adminRole}
        adminUsername={adminUsername}
        allowedTabs={allowedTabs}
        tenantName={tenantName}
        tenantStatus={tenantStatus}
        trialEndsAt={trialEndsAt}
        onLogout={handleLogout}
        onExportCSV={handleExportCSV}
        onNewBooking={handleNewBooking}
      >
        {/* Dashboard Tab */}
        {selectedTab === "dashboard" && (
          <DashboardTab
            adminToken={adminToken}
            selectedTimeRange={selectedTimeRange}
            onTimeRangeChange={setSelectedTimeRange}
            onViewBooking={handleViewBookingById}
            onEditBooking={handleEditBookingById}
          />
        )}

        {/* Calendar Tab */}
        {selectedTab === "calendar" && (
          <CalendarTab
            adminToken={adminToken}
            onViewBooking={handleViewBooking}
            onNewBooking={handleNewBooking}
            onNewBookingWithData={handleNewBookingWithData}
          />
        )}

        {/* Bookings Tab */}
        {selectedTab === "bookings" && (
          <BookingsTab
            adminToken={adminToken}
            onViewBooking={handleViewBooking}
            onOpenWhatsApp={openWhatsApp}
          />
        )}

        {/* Customers Tab */}
        {selectedTab === "customers" && (
          <CustomersTab
            adminToken={adminToken}
            onViewCustomerBookings={handleViewCustomerBookings}
            onOpenWhatsApp={openWhatsApp}
          />
        )}

        {/* Inquiries Tab */}
        {selectedTab === "inquiries" && (
          <InquiriesTab
            adminToken={adminToken}
            onOpenWhatsApp={openWhatsApp}
          />
        )}

        {/* Fleet Tab */}
        {selectedTab === "fleet" && (
          <FleetManagement adminToken={adminToken} />
        )}

        {/* Maintenance Tab */}
        {selectedTab === "maintenance" && (
          <MaintenanceTab adminToken={adminToken} />
        )}

        {/* Inventory Tab */}
        {selectedTab === "inventory" && (
          <InventoryTab adminToken={adminToken} />
        )}

        {/* SEO Tab (Dashboard + Campanas + Experimentos + Informes + Salud) */}
        {selectedTab === "analytics" && (
          <SeoTab adminToken={adminToken} />
        )}

        {/* SEO Autopilot Tab */}
        {selectedTab === "autopilot" && (
          <AutopilotTab adminToken={adminToken} />
        )}

        {/* Meta Ads Tab */}
        {selectedTab === "ads" && (
          <MetaAdsTab adminToken={adminToken} />
        )}

        {/* Gallery Tab */}
        {selectedTab === "gallery" && (
          <GalleryManagement adminToken={adminToken} />
        )}

        {/* Gift Cards Tab */}
        {selectedTab === "giftcards" && (
          <GiftCardManagement adminToken={adminToken} />
        )}

        {/* Shop Tab — merch orders + stock */}
        {selectedTab === "shop" && <ShopTab />}

        {/* Discounts Tab */}
        {selectedTab === "discounts" && (
          <DiscountManagement adminToken={adminToken} />
        )}

        {/* Pricing Tab — dynamic pricing overrides */}
        {selectedTab === "pricing" && (
          <PricingTab adminToken={adminToken} />
        )}

        {/* Blog Tab */}
        {selectedTab === "blog" && (
          <BlogManagement adminToken={adminToken} />
        )}

        {/* Employees Tab */}
        {selectedTab === "employees" && (
          <EmployeeManagement adminToken={adminToken} />
        )}

        {/* Tenant Config Tab */}
        {selectedTab === "config" && (
          <TenantAdminTab adminToken={adminToken} />
        )}
      </AdminLayout>

      {/* Command Palette (Cmd+K / Ctrl+K) */}
      <CommandPalette
        onNavigate={setSelectedTab}
        onNewBooking={handleNewBooking}
        onExportCSV={handleExportCSV}
        onLogout={handleLogout}
      />

      {/* Booking Details Modal */}
      <BookingDetailsModal
        open={showBookingDetails}
        onOpenChange={setShowBookingDetails}
        booking={selectedBooking}
        isEditing={isEditing}
        isCreating={isCreatingBooking}
        prefillData={bookingPrefillData}
        adminToken={adminToken}
        onEditStart={() => setIsEditing(true)}
        onEditCancel={() => {
          setIsEditing(false);
          setIsCreatingBooking(false);
          setBookingPrefillData(null);
        }}
        onOpenWhatsApp={openWhatsApp}
      />
    </>
  );
}
