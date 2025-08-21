/**
 * Détails avancés - VÆG CONFORMITÉ Back Office
 * Gestion des analyses détaillées et des graphiques
 */

class DetailsManager {
    constructor() {
        this.charts = {};
        this.init();
    }

    async init() {
        try {
            await this.initializeCharts();
            this.bindEvents();
            this.loadData();
            console.log('✅ Détails avancés initialisés');
        } catch (error) {
            console.error('❌ Erreur initialisation détails:', error);
        }
    }

    /**
     * Initialiser les graphiques
     */
    async initializeCharts() {
        // Graphique de trafic
        const trafficCtx = document.getElementById('trafficChart');
        if (trafficCtx) {
            this.charts.traffic = new Chart(trafficCtx, {
                type: 'line',
                data: {
                    labels: this.getLast30Days(),
                    datasets: [{
                        label: 'Visiteurs',
                        data: this.generateTrafficData(30),
                        borderColor: '#1A3D7C',
                        backgroundColor: 'rgba(26, 61, 124, 0.1)',
                        tension: 0.4
                    }, {
                        label: 'Pages vues',
                        data: this.generatePageViewsData(30),
                        borderColor: '#28a745',
                        backgroundColor: 'rgba(40, 167, 69, 0.1)',
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: {
                            color: '#f0f0f0'
                            }
                        },
                        x: {
                            grid: {
                                color: '#f0f0f0'
                            }
                        }
                    }
                }
            });
        }

        // Graphique des sources
        const sourceCtx = document.getElementById('sourceChart');
        if (sourceCtx) {
            this.charts.source = new Chart(sourceCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Recherche organique', 'Direct', 'Réseaux sociaux', 'Email', 'Publicité'],
                    datasets: [{
                        data: [45, 25, 15, 10, 5],
                        backgroundColor: [
                            '#1A3D7C',
                            '#28a745',
                            '#17a2b8',
                            '#ffc107',
                            '#dc3545'
                        ],
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                padding: 20,
                                usePointStyle: true
                            }
                        }
                    }
                }
            });
        }
    }

    /**
     * Lier les événements
     */
    bindEvents() {
        // Filtre de période
        const periodFilter = document.getElementById('periodFilter');
        if (periodFilter) {
            periodFilter.addEventListener('change', (e) => {
                this.updatePeriod(parseInt(e.target.value));
            });
        }

        // Bouton actualiser
        const refreshBtn = document.getElementById('refreshData');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.refreshData();
            });
        }

        // Boutons d'export
        const exportBtns = document.querySelectorAll('.btn-export');
        exportBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const table = e.target.closest('.table-container').querySelector('table');
                this.exportTable(table);
            });
        });
    }

    /**
     * Charger les données
     */
    async loadData() {
        try {
            // Simulation du chargement des données
            await this.simulateDataLoading();
            this.updateMetrics();
            this.updateTables();
        } catch (error) {
            console.error('❌ Erreur chargement données:', error);
        }
    }

    /**
     * Simuler le chargement des données
     */
    async simulateDataLoading() {
        return new Promise(resolve => {
            setTimeout(resolve, 1000);
        });
    }

    /**
     * Mettre à jour les métriques
     */
    updateMetrics() {
        const metrics = {
            uniqueVisitors: this.formatNumber(12847),
            pageViews: this.formatNumber(45623),
            avgTime: '3m 42s',
            bounceRate: '32.5%'
        };

        Object.keys(metrics).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.textContent = metrics[key];
            }
        });
    }

    /**
     * Mettre à jour les tableaux
     */
    updateTables() {
        // Les données sont déjà dans le HTML
        // Ici on pourrait ajouter de l'interactivité
        const tables = document.querySelectorAll('.data-table');
        tables.forEach(table => {
            this.makeTableInteractive(table);
        });
    }

    /**
     * Rendre un tableau interactif
     */
    makeTableInteractive(table) {
        const headers = table.querySelectorAll('th');
        headers.forEach((header, index) => {
            header.style.cursor = 'pointer';
            header.addEventListener('click', () => {
                this.sortTable(table, index);
            });
        });
    }

    /**
     * Trier un tableau
     */
    sortTable(table, columnIndex) {
        const tbody = table.querySelector('tbody');
        const rows = Array.from(tbody.querySelectorAll('tr'));
        
        rows.sort((a, b) => {
            const aValue = a.cells[columnIndex].textContent.trim();
            const bValue = b.cells[columnIndex].textContent.trim();
            
            // Essayer de comparer comme des nombres
            const aNum = parseFloat(aValue.replace(/[^\d.-]/g, ''));
            const bNum = parseFloat(bValue.replace(/[^\d.-]/g, ''));
            
            if (!isNaN(aNum) && !isNaN(bNum)) {
                return bNum - aNum; // Tri décroissant pour les nombres
            }
            
            return aValue.localeCompare(bValue);
        });
        
        rows.forEach(row => tbody.appendChild(row));
    }

    /**
     * Mettre à jour la période
     */
    updatePeriod(days) {
        if (this.charts.traffic) {
            this.charts.traffic.data.labels = this.getLastNDays(days);
            this.charts.traffic.data.datasets[0].data = this.generateTrafficData(days);
            this.charts.traffic.data.datasets[1].data = this.generatePageViewsData(days);
            this.charts.traffic.update();
        }
    }

    /**
     * Actualiser les données
     */
    async refreshData() {
        const refreshBtn = document.getElementById('refreshData');
        const icon = refreshBtn.querySelector('i');
        
        // Animation de rotation
        icon.style.animation = 'spin 1s linear infinite';
        refreshBtn.disabled = true;
        
        try {
            await this.loadData();
            this.showNotification('Données actualisées avec succès', 'success');
        } catch (error) {
            this.showNotification('Erreur lors de l\'actualisation', 'error');
        } finally {
            icon.style.animation = '';
            refreshBtn.disabled = false;
        }
    }

    /**
     * Exporter un tableau
     */
    exportTable(table) {
        const csv = this.tableToCSV(table);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'export_donnees.csv';
        a.click();
        
        window.URL.revokeObjectURL(url);
        this.showNotification('Tableau exporté avec succès', 'success');
    }

    /**
     * Convertir un tableau en CSV
     */
    tableToCSV(table) {
        const rows = table.querySelectorAll('tr');
        const csv = [];
        
        rows.forEach(row => {
            const cols = row.querySelectorAll('th, td');
            const rowData = Array.from(cols).map(col => 
                `"${col.textContent.trim().replace(/"/g, '""')}"`
            );
            csv.push(rowData.join(','));
        });
        
        return csv.join('\n');
    }

    /**
     * Générer les données de trafic
     */
    generateTrafficData(days) {
        const data = [];
        for (let i = 0; i < days; i++) {
            data.push(Math.floor(Math.random() * 500) + 200);
        }
        return data;
    }

    /**
     * Générer les données de pages vues
     */
    generatePageViewsData(days) {
        const data = [];
        for (let i = 0; i < days; i++) {
            data.push(Math.floor(Math.random() * 1500) + 800);
        }
        return data;
    }

    /**
     * Obtenir les N derniers jours
     */
    getLastNDays(n) {
        const days = [];
        for (let i = n - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            days.push(date.toLocaleDateString('fr-FR', { 
                day: '2-digit', 
                month: '2-digit' 
            }));
        }
        return days;
    }

    /**
     * Obtenir les 30 derniers jours
     */
    getLast30Days() {
        return this.getLastNDays(30);
    }

    /**
     * Formater un nombre
     */
    formatNumber(num) {
        return new Intl.NumberFormat('fr-FR').format(num);
    }

    /**
     * Afficher une notification
     */
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'times' : 'info'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Actions globales
function generateReport() {
    alert('Génération du rapport PDF en cours...');
}

function scheduleReport() {
    alert('Configuration de la programmation de rapport...');
}

function exportData() {
    alert('Export des données en cours...');
}

function configureAlerts() {
    alert('Configuration des alertes...');
}

// Style pour les notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem;
        border-radius: 8px;
        color: white;
        z-index: 1000;
        animation: slideIn 0.3s ease;
    }
    
    .notification.success { background: #28a745; }
    .notification.error { background: #dc3545; }
    .notification.info { background: #17a2b8; }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    @keyframes slideIn {
        from { transform: translateX(100%); }
        to { transform: translateX(0); }
    }
`;
document.head.appendChild(style);

// Initialiser l'application
document.addEventListener('DOMContentLoaded', () => {
    new DetailsManager();
});
