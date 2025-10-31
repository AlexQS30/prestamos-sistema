class PrestamosApp {
    constructor() {
        this.token = localStorage.getItem('token');
        this.user = JSON.parse(localStorage.getItem('user') || 'null');
        this.init();
    }

    init() {
        this.checkAuth();
        this.setupNavigation();
        this.loadDashboardData();
        this.loadClientsData();
        this.loadLoansData();
        this.loadPaymentsData();
    }

    checkAuth() {
        if (!this.token || !this.user) {
            window.location.href = '/login';
            return;
        }
        
        document.getElementById('userName').textContent = this.user.full_name || this.user.username;
    }

setupNavigation() {
    const navLinks = document.querySelectorAll('.sidebar .nav-link');
    const contentSections = document.querySelectorAll('.content-section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remover clase active de todos los enlaces
            navLinks.forEach(nav => nav.classList.remove('active'));
            
            // Agregar clase active al enlace clickeado
            link.classList.add('active');
            
            // Ocultar todas las secciones
            contentSections.forEach(section => {
                section.classList.remove('active', 'fade-in');
            });
            
            // Mostrar la sección correspondiente
            const targetSection = link.getAttribute('data-section');
            const sectionToShow = document.getElementById(targetSection);
            sectionToShow.classList.add('active');
            
            // Cargar datos específicos para la sección de reportes
            if (targetSection === 'reports') {
                loadReportsSection();
            }
            
            setTimeout(() => {
                sectionToShow.classList.add('fade-in');
            }, 10);
        });
    });
}

    async loadDashboardData() {
    try {
        const [loansResponse, clientsResponse, paymentsResponse] = await Promise.all([
            fetch('/api/loans', {
                headers: { 'Authorization': `Bearer ${this.token}` }
            }),
            fetch('/api/clients', {
                headers: { 'Authorization': `Bearer ${this.token}` }
            }),
            fetch('/api/payments', {
                headers: { 'Authorization': `Bearer ${this.token}` }
            })
        ]);

        if (loansResponse.ok && clientsResponse.ok && paymentsResponse.ok) {
            const loans = await loansResponse.json();
            const clients = await clientsResponse.json();
            const payments = await paymentsResponse.json();
            
            this.updateDashboard(loans, clients, payments);
        } else {
            // Si hay error, usar datos de ejemplo temporalmente
            console.log('⚠️  Usando datos de ejemplo (BD no disponible)');
            this.useSampleData();
        }
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        this.useSampleData();
    }
}

// Función para usar datos de ejemplo cuando MySQL no esté disponible
useSampleData() {
    const sampleLoans = [
        { id: 1, client_name: "Juan Pérez", amount: 5000, weekly_payment: 1310, status: "Activo" },
        { id: 2, client_name: "María García", amount: 3000, weekly_payment: 860, status: "Activo" },
        { id: 3, client_name: "Carlos López", amount: 7000, weekly_payment: 1834, status: "Activo" }
    ];
    
    const sampleClients = [
        { id: 1, name: "Juan Pérez", phone: "555-1234", email: "juan@example.com", status: "Activo" },
        { id: 2, name: "María García", phone: "555-5678", email: "maria@example.com", status: "Activo" },
        { id: 3, name: "Carlos López", phone: "555-9012", email: "carlos@example.com", status: "Activo" }
    ];
    
    const samplePayments = [
        { id: 1, client_name: "Juan Pérez", amount: 1310, payment_method: "Efectivo" },
        { id: 2, client_name: "Juan Pérez", amount: 1310, payment_method: "Yape" },
        { id: 3, client_name: "Carlos López", amount: 1834, payment_method: "Transferencia" },
        { id: 4, client_name: "María García", amount: 860, payment_method: "Efectivo" }
    ];
    
    this.updateDashboard(sampleLoans, sampleClients, samplePayments);
    
    // Mostrar mensaje informativo
    document.getElementById('upcoming-payments').innerHTML = `
        <tr>
            <td colspan="6" class="text-center text-warning">
                <i class="fas fa-info-circle me-2"></i>
                Usando datos de ejemplo - MySQL no disponible
            </td>
        </tr>
    `;
}

    updateDashboard(loans, clients, payments) {
        // Calcular estadísticas
        const totalLoans = loans.reduce((sum, loan) => sum + parseFloat(loan.amount || 0), 0);
        const totalCollected = payments.reduce((sum, payment) => sum + parseFloat(payment.amount || 0), 0);
        const totalClients = clients.length;
        const pendingPayments = loans.length; // Simplificado por ahora

        // Actualizar UI
        document.getElementById('total-loans').textContent = totalLoans.toLocaleString();
        document.getElementById('total-collected').textContent = totalCollected.toLocaleString();
        document.getElementById('total-clients').textContent = totalClients;
        document.getElementById('pending-payments').textContent = pendingPayments;

        // Actualizar próximos pagos
        this.updateUpcomingPayments(loans);
    }

    updateUpcomingPayments(loans) {
        const tbody = document.getElementById('upcoming-payments');
        
        if (loans.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted">
                        No hay préstamos activos
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = loans.map(loan => `
            <tr>
                <td>${loan.client_name || 'Cliente'}</td>
                <td>Préstamo #${loan.id}</td>
                <td>${new Date().toLocaleDateString()}</td>
                <td><span class="currency-symbol">S/</span> ${(loan.weekly_payment || 0).toLocaleString()}</td>
                <td><span class="badge bg-warning">Pendiente</span></td>
                <td>
                    <button class="btn btn-sm btn-success">
                        <i class="fas fa-check me-1"></i>Registrar Pago
                    </button>
                </td>
            </tr>
        `).join('');
    }

    async loadClientsData() {
        try {
            const response = await fetch('/api/clients', {
                headers: { 'Authorization': `Bearer ${this.token}` }
            });
            
            if (response.ok) {
                const clients = await response.json();
                this.updateClientsTable(clients);
            } else {
                this.handleAuthError();
            }
        } catch (error) {
            console.error('Error loading clients:', error);
            this.showError('clients-table', 'Error cargando clientes');
        }
    }

    updateClientsTable(clients) {
        const tbody = document.getElementById('clients-table');
        
        if (clients.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted">
                        No hay clientes registrados
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = clients.map(client => `
            <tr>
                <td>${client.id}</td>
                <td>${client.name}</td>
                <td>${client.phone || '-'}</td>
                <td>${client.email || '-'}</td>
                <td><span class="badge bg-success">${client.status || 'Activo'}</span></td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-1">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    async loadLoansData() {
        try {
            const response = await fetch('/api/loans', {
                headers: { 'Authorization': `Bearer ${this.token}` }
            });
            
            if (response.ok) {
                const loans = await response.json();
                this.updateLoansTable(loans);
            } else {
                this.handleAuthError();
            }
        } catch (error) {
            console.error('Error loading loans:', error);
            this.showError('loans-table', 'Error cargando préstamos');
        }
    }

    updateLoansTable(loans) {
        const tbody = document.getElementById('loans-table');
        
        if (loans.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center text-muted">
                        No hay préstamos activos
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = loans.map(loan => `
            <tr>
                <td>${loan.id}</td>
                <td>${loan.client_name || 'Cliente'}</td>
                <td><span class="currency-symbol">S/</span> ${(loan.amount || 0).toLocaleString()}</td>
                <td>${loan.interest_rate || 0}%</td>
                <td><span class="currency-symbol">S/</span> ${(loan.weekly_payment || 0).toLocaleString()}</td>
                <td><span class="badge bg-success">${loan.status || 'Activo'}</span></td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-1">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-success me-1">
                        <i class="fas fa-money-bill"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    async loadPaymentsData() {
        try {
            const response = await fetch('/api/payments', {
                headers: { 'Authorization': `Bearer ${this.token}` }
            });
            
            if (response.ok) {
                const payments = await response.json();
                this.updatePaymentsTable(payments);
            } else {
                this.handleAuthError();
            }
        } catch (error) {
            console.error('Error loading payments:', error);
            this.showError('payments-table', 'Error cargando pagos');
        }
    }

    updatePaymentsTable(payments) {
        const tbody = document.getElementById('payments-table');
        
        if (payments.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center text-muted">
                        No hay pagos registrados
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = payments.map(payment => `
            <tr>
                <td>${payment.id}</td>
                <td>${payment.client || 'Cliente'}</td>
                <td>Préstamo #${payment.loan_id || 1}</td>
                <td>${new Date(payment.payment_date || new Date()).toLocaleDateString()}</td>
                <td><span class="currency-symbol">S/</span> ${(payment.amount || 0).toLocaleString()}</td>
                <td>${payment.payment_method || 'Efectivo'}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-1">
                        <i class="fas fa-edit"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    showError(elementId, message) {
        const element = document.getElementById(elementId);
        if (element) {
            element.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center text-danger">
                        <i class="fas fa-exclamation-triangle me-2"></i>
                        ${message}
                    </td>
                </tr>
            `;
        }
    }

    handleAuthError() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
}
// Calculadora de préstamos
function showCalculator() {
    const calculatorModal = new bootstrap.Modal(document.getElementById('calculatorModal'));
    calculatorModal.show();
}

function calculateLoan() {
    const amount = parseFloat(document.getElementById('calcAmount').value);
    const interest = parseFloat(document.getElementById('calcInterest').value);
    const weeks = parseInt(document.getElementById('calcWeeks').value);
    
    if (!amount || !weeks) {
        alert('Por favor complete todos los campos');
        return;
    }
    
    // Cálculo de interés semanal
    const weeklyInterestRate = Math.pow(1 + interest/100, 1/4.33) - 1;
    const weeklyPayment = amount * weeklyInterestRate / (1 - Math.pow(1 + weeklyInterestRate, -weeks));
    const totalPayment = weeklyPayment * weeks;
    const totalInterest = totalPayment - amount;
    
    const resultsDiv = document.getElementById('calcResults');
    resultsDiv.innerHTML = `
        <div class="d-flex justify-content-between mb-2">
            <span>Cuota Semanal:</span>
            <strong class="text-primary">S/ ${Math.round(weeklyPayment).toLocaleString()}</strong>
        </div>
        <div class="d-flex justify-content-between mb-2">
            <span>Total a Pagar:</span>
            <strong class="text-success">S/ ${Math.round(totalPayment).toLocaleString()}</strong>
        </div>
        <div class="d-flex justify-content-between mb-2">
            <span>Interés Total:</span>
            <strong class="text-warning">S/ ${Math.round(totalInterest).toLocaleString()}</strong>
        </div>
        <div class="d-flex justify-content-between mb-2">
            <span>Monto Solicitado:</span>
            <strong>S/ ${amount.toLocaleString()}</strong>
        </div>
        <hr>
        <small class="text-muted">
            <i class="fas fa-info-circle me-1"></i>
            Cálculo basado en interés compuesto semanal
        </small>
    `;
}

// Inicializar aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.app = new PrestamosApp();
});
// Variables globales para los gráficos
let incomeChart, loansPieChart, loansStatusChart, paymentMethodsChart;

// Cargar datos de reportes cuando se active la sección
function loadReportsSection() {
    loadReportStatistics();
    loadCharts();
}

// Cargar estadísticas generales
async function loadReportStatistics() {
    try {
        const response = await fetch('/api/reports/statistics', {
            headers: { 'Authorization': `Bearer ${window.app.token}` }
        });
        
        if (response.ok) {
            const stats = await response.json();
            document.getElementById('total-income').textContent = `S/ ${parseFloat(stats.totalIncome).toLocaleString()}`;
            document.getElementById('active-clients').textContent = stats.activeClients;
            document.getElementById('avg-interest').textContent = `${stats.avgInterest}%`;
            document.getElementById('payment-rate').textContent = `${stats.paymentRate}%`;
        }
    } catch (error) {
        console.error('Error cargando estadísticas:', error);
    }
}

// Cargar todos los gráficos
async function loadCharts() {
    await loadIncomeChart();
    await loadLoansPieChart();
    await loadLoansStatusChart();
    await loadPaymentMethodsChart();
}

// Gráfico de ingresos mensuales
async function loadIncomeChart() {
    try {
        const year = document.getElementById('incomeYear').value;
        const response = await fetch(`/api/reports/monthly-income/${year}`, {
            headers: { 'Authorization': `Bearer ${window.app.token}` }
        });
        
        if (response.ok) {
            const monthlyData = await response.json();
            
            const ctx = document.getElementById('incomeChart').getContext('2d');
            
            // Destruir gráfico anterior si existe
            if (incomeChart) {
                incomeChart.destroy();
            }
            
            incomeChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
                    datasets: [{
                        label: 'Ingresos (S/)',
                        data: monthlyData,
                        backgroundColor: 'rgba(67, 97, 238, 0.6)',
                        borderColor: 'rgba(67, 97, 238, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return 'S/ ' + value.toLocaleString();
                                }
                            }
                        }
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error cargando gráfico de ingresos:', error);
    }
}

// Gráfico de distribución de préstamos
async function loadLoansPieChart() {
    try {
        const response = await fetch('/api/reports/loans-distribution', {
            headers: { 'Authorization': `Bearer ${window.app.token}` }
        });
        
        if (response.ok) {
            const distribution = await response.json();
            
            const ctx = document.getElementById('loansPieChart').getContext('2d');
            
            if (loansPieChart) {
                loansPieChart.destroy();
            }
            
            loansPieChart = new Chart(ctx, {
                type: 'pie',
                data: {
                    labels: distribution.map(item => item.range),
                    datasets: [{
                        data: distribution.map(item => item.count),
                        backgroundColor: [
                            '#4361ee', '#4cc9f0', '#3f37c9', '#4895ef'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error cargando gráfico de distribución:', error);
    }
}

// Gráfico de préstamos por estado
async function loadLoansStatusChart() {
    try {
        const response = await fetch('/api/reports/loans-by-status', {
            headers: { 'Authorization': `Bearer ${window.app.token}` }
        });
        
        if (response.ok) {
            const statusData = await response.json();
            
            const ctx = document.getElementById('loansStatusChart').getContext('2d');
            
            if (loansStatusChart) {
                loansStatusChart.destroy();
            }
            
            loansStatusChart = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: statusData.map(item => item.status),
                    datasets: [{
                        data: statusData.map(item => item.count),
                        backgroundColor: [
                            '#28a745', '#4361ee', '#ffc107'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error cargando gráfico de estados:', error);
    }
}

// Gráfico de métodos de pago
async function loadPaymentMethodsChart() {
    try {
        const response = await fetch('/api/reports/payment-methods', {
            headers: { 'Authorization': `Bearer ${window.app.token}` }
        });
        
        if (response.ok) {
            const methodsData = await response.json();
            
            const ctx = document.getElementById('paymentMethodsChart').getContext('2d');
            
            if (paymentMethodsChart) {
                paymentMethodsChart.destroy();
            }
            
            paymentMethodsChart = new Chart(ctx, {
                type: 'polarArea',
                data: {
                    labels: methodsData.map(item => item.payment_method),
                    datasets: [{
                        data: methodsData.map(item => item.count),
                        backgroundColor: [
                            '#4361ee', '#4cc9f0', '#3f37c9', '#4895ef', '#560bad'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error cargando gráfico de métodos de pago:', error);
    }
}

// Generar reporte detallado
async function generateDetailedReport() {
    try {
        const reportType = document.getElementById('reportType').value;
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        
        const response = await fetch(`/api/reports/detailed?type=${reportType}&startDate=${startDate}&endDate=${endDate}`, {
            headers: { 'Authorization': `Bearer ${window.app.token}` }
        });
        
        if (response.ok) {
            const reportData = await response.json();
            displayDetailedReport(reportData, reportType);
        }
    } catch (error) {
        console.error('Error generando reporte detallado:', error);
    }
}

// Mostrar reporte detallado
function displayDetailedReport(data, reportType) {
    const resultsDiv = document.getElementById('reportResults');
    
    if (data.length === 0) {
        resultsDiv.innerHTML = `
            <div class="alert alert-info text-center">
                <i class="fas fa-info-circle me-2"></i>
                No hay datos para el período seleccionado
            </div>
        `;
        return;
    }
    
    let periodLabel = 'Período';
    switch (reportType) {
        case 'weekly': periodLabel = 'Semana'; break;
        case 'monthly': periodLabel = 'Mes'; break;
        case 'yearly': periodLabel = 'Año'; break;
    }
    
    const tableHTML = `
        <div class="table-responsive">
            <table class="table table-striped table-hover">
                <thead>
                    <tr>
                        <th>${periodLabel}</th>
                        <th>Préstamos</th>
                        <th>Pagos</th>
                        <th>Clientes</th>
                        <th>Total Recaudado</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(item => `
                        <tr>
                            <td>${item.period}</td>
                            <td>${item.loans_count}</td>
                            <td>${item.payments_count}</td>
                            <td>${item.clients_served}</td>
                            <td><strong>S/ ${parseFloat(item.total_collected).toLocaleString()}</strong></td>
                        </tr>
                    `).join('')}
                </tbody>
                <tfoot>
                    <tr class="table-primary">
                        <td><strong>TOTAL</strong></td>
                        <td><strong>${data.reduce((sum, item) => sum + parseInt(item.loans_count), 0)}</strong></td>
                        <td><strong>${data.reduce((sum, item) => sum + parseInt(item.payments_count), 0)}</strong></td>
                        <td><strong>${data.reduce((sum, item) => sum + parseInt(item.clients_served), 0)}</strong></td>
                        <td><strong>S/ ${data.reduce((sum, item) => sum + parseFloat(item.total_collected), 0).toLocaleString()}</strong></td>
                    </tr>
                </tfoot>
            </table>
        </div>
    `;
    
    resultsDiv.innerHTML = tableHTML;
}

// Funciones de exportación (simuladas por ahora)
function generatePDFReport() {
    alert('📊 Función de exportación PDF será implementada próximamente');
}

function exportToExcel() {
    alert('📈 Función de exportación Excel será implementada próximamente');
}
// Función de diagnóstico para reportes
async function debugReports() {
    console.log('🔍 Iniciando diagnóstico de reportes...');
    
    try {
        // Probar conexión básica
        const healthResponse = await fetch('/api/health');
        console.log('✅ Health check:', await healthResponse.json());
        
        // Probar estadísticas
        const statsResponse = await fetch('/api/reports/statistics', {
            headers: { 'Authorization': `Bearer ${window.app.token}` }
        });
        console.log('📊 Stats response status:', statsResponse.status);
        
        if (statsResponse.ok) {
            const stats = await statsResponse.json();
            console.log('📈 Datos de estadísticas:', stats);
        } else {
            console.error('❌ Error en stats:', await statsResponse.text());
        }
        
        // Probar ingresos mensuales
        const incomeResponse = await fetch('/api/reports/monthly-income/2024', {
            headers: { 'Authorization': `Bearer ${window.app.token}` }
        });
        console.log('💰 Income response status:', incomeResponse.status);
        
        if (incomeResponse.ok) {
            const incomeData = await incomeResponse.json();
            console.log('📅 Datos de ingresos:', incomeData);
        }
        
    } catch (error) {
        console.error('💥 Error en diagnóstico:', error);
    }
}

// Llamar al diagnóstico cuando se cargue la sección de reportes
function loadReportsSection() {
    console.log('📊 Cargando sección de reportes...');
    debugReports(); // <-- Agregar esta línea
    loadReportStatistics();
    loadCharts();
}