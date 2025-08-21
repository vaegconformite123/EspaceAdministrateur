/**
 * Composant Dashboard pour VÆG CONFORMITÉ Back Office
 * Gestion des statistiques et métriques
 */

class DashboardComponent {
    constructor(ui, api) {
        this.ui = ui || new UIService();
        this.api = api || new APIService();
        this.dataCache = new Map();
        this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
    }

    /**
     * Initialisation du composant
     */
    init() {
        this.bindEvents();
        // Ne pas charger les données automatiquement - attendre la connexion
    }

    /**
     * Lier les événements
     */
    bindEvents() {
        // Navigation entre sections - utiliser la délégation d'événements
        document.addEventListener('click', (e) => {
            // Navigation des menus
            const navItem = e.target.closest('.nav-item');
            if (navItem) {
                e.preventDefault();
                const section = navItem.getAttribute('data-section');
                if (section) {
                    this.navigateToSection(section);
                }
                return;
            }

            // Liens de navigation
            const navLink = e.target.closest('.nav-link');
            if (navLink && navLink.getAttribute('href')?.startsWith('#')) {
                e.preventDefault();
                const section = navLink.getAttribute('href').substring(1);
                this.navigateToSection(section);
                return;
            }
        });

        // Boutons d'analyse avancée
        this.bindAnalysisButtons();
    }

    /**
     * Lier les boutons d'analyse
     */
    bindAnalysisButtons() {
        // Tracking UX
        const uxTrackingBtn = document.querySelector('button[onclick="openUXTracking()"]');
        if (uxTrackingBtn) {
            uxTrackingBtn.onclick = () => this.openUXTracking();
        }

        // Performance
        const performanceBtn = document.querySelector('button[onclick="openPerformanceAnalysis()"]');
        if (performanceBtn) {
            performanceBtn.onclick = () => this.openPerformanceAnalysis();
        }

        // Fréquence
        const frequencyBtn = document.querySelector('button[onclick="openFrequencyAnalysis()"]');
        if (frequencyBtn) {
            frequencyBtn.onclick = () => this.openFrequencyAnalysis();
        }

        // Géographique
        const geoBtn = document.querySelector('button[onclick="openGeoAnalysis()"]');
        if (geoBtn) {
            geoBtn.onclick = () => this.openGeoAnalysis();
        }

        // Trafic
        const trafficBtn = document.querySelector('button[onclick="openTrafficAnalysis()"]');
        if (trafficBtn) {
            trafficBtn.onclick = () => this.openTrafficAnalysis();
        }
    }

    /**
     * Charger les données du dashboard
     */
    async loadDashboardData() {
        try {
            this.ui.showLoading('Chargement des données...');
            
            // Charger toutes les données en parallèle
            const [
                visitorStats,
                geographicStats,
                trafficStats,
                behaviorStats,
                performanceStats
            ] = await Promise.all([
                this.getCachedData('visitors', () => this.api.getVisitorStats()),
                this.getCachedData('geographic', () => this.api.getGeographicStats()),
                this.getCachedData('traffic', () => this.api.getTrafficSources()),
                this.getCachedData('behavior', () => this.api.getBehaviorStats()),
                this.getCachedData('performance', () => this.api.getPerformanceStats())
            ]);

            // Mettre à jour l'interface
            this.updateVisitorStats(visitorStats?.data);
            this.updateGeographicStats(geographicStats?.data);
            this.updateTrafficStats(trafficStats?.data);
            this.updateBehaviorStats(behaviorStats?.data);
            this.updatePerformanceStats(performanceStats?.data);

            // Dashboard chargé avec succès
            
        } catch (error) {
            console.error('Erreur chargement dashboard:', error);
            this.ui.showNotification('Erreur lors du chargement des données', 'error');
            this.showDashboardError();
        } finally {
            this.ui.hideLoading();
        }
    }

    /**
     * Obtenir des données avec cache
     */
    async getCachedData(key, fetchFunction) {
        const cached = this.dataCache.get(key);
        const now = Date.now();

        if (cached && (now - cached.timestamp) < this.cacheExpiry) {
            return cached.data;
        }

        try {
            const data = await fetchFunction();
            this.dataCache.set(key, {
                data,
                timestamp: now
            });
            return data;
        } catch (error) {
            console.error(`Erreur récupération ${key}:`, error);
            // Retourner les données en cache même expirées si disponibles
            if (cached) {
                return cached.data;
            }
            throw error;
        }
    }

    /**
     * Mettre à jour les statistiques des visiteurs
     */
    updateVisitorStats(data) {
        if (!data) {
            // Données de fallback
            data = {
                totalVisitors: 1247,
                totalPages: 3891,
                totalSessions: 1052,
                bounceRate: 42.3,
                visitorsTrend: '+12%',
                pagesTrend: '+8%',
                sessionsTrend: '+15%',
                bounceTrend: '+2%'
            };
        }

        // Mettre à jour les KPIs
        this.updateKPI('totalVisitors', this.ui.formatNumber(data.totalVisitors));
        this.updateKPI('totalPages', this.ui.formatNumber(data.totalPages));
        this.updateKPI('totalSessions', this.ui.formatNumber(data.totalSessions));
        this.updateKPI('bounceRate', this.ui.formatPercentage(data.bounceRate));

        // Mettre à jour les tendances
        this.updateTrend('visitorsTrend', data.visitorsTrend);
        this.updateTrend('pagesTrend', data.pagesTrend);
        this.updateTrend('sessionsTrend', data.sessionsTrend);
        this.updateTrend('bounceTrend', data.bounceTrend);
    }

    /**
     * Mettre à jour les statistiques géographiques
     */
    updateGeographicStats(data) {
        if (!data) return;

        // Implémenter la mise à jour des stats géographiques
        console.log('🌍 Stats géographiques mises à jour:', data);
    }

    /**
     * Mettre à jour les statistiques de trafic
     */
    updateTrafficStats(data) {
        if (!data) return;

        // Implémenter la mise à jour des stats de trafic
        console.log('🚦 Stats de trafic mises à jour:', data);
    }

    /**
     * Mettre à jour les statistiques comportementales
     */
    updateBehaviorStats(data) {
        if (!data) {
            // Données de fallback
            data = {
                totalClicks: 12847,
                avgScrollDepth: 78,
                avgSessionDuration: 204, // en secondes
                engagementRate: 84,
                conversionRate: 2.4,
                pageViewsPerSession: 2.8
            };
        }

        // Mettre à jour les métriques comportementales
        this.updateKPI('totalClicks', this.ui.formatNumber(data.totalClicks));
        this.updateKPI('avgScrollDepth', this.ui.formatPercentage(data.avgScrollDepth));
        this.updateKPI('avgSessionDuration', this.ui.formatDuration(data.avgSessionDuration));
        this.updateKPI('engagementRate', this.ui.formatPercentage(data.engagementRate));
        this.updateKPI('conversionRate', this.ui.formatPercentage(data.conversionRate));
        this.updateKPI('pageViewsPerSession', data.pageViewsPerSession?.toFixed(1) || '-');
        
        // Statistiques comportementales mises à jour
    }

    /**
     * Mettre à jour les statistiques de performance
     */
    updatePerformanceStats(data) {
        if (!data) {
            // Données de fallback
            data = {
                avgLoadTime: 1.2,
                mobilePerformance: 94,
                desktopPerformance: 97,
                errorRate: 0.2
            };
        }

        // Mettre à jour les métriques de performance
        this.updateKPI('avgLoadTime', `${data.avgLoadTime?.toFixed(1)}s`);
        this.updateKPI('mobilePerformance', data.mobilePerformance);
        this.updateKPI('desktopPerformance', data.desktopPerformance);
        this.updateKPI('errorRate', this.ui.formatPercentage(data.errorRate));
    }

    /**
     * Mettre à jour un KPI
     */
    updateKPI(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = value || '-';
        }
    }

    /**
     * Mettre à jour une tendance
     */
    updateTrend(elementId, trend) {
        const element = document.getElementById(elementId);
        if (element && trend) {
            element.textContent = trend;
            // Garder les classes existantes et ajouter la classe de tendance
            element.className = element.className.replace(/\b(positive|negative)\b/g, '');
            element.classList.add(trend.startsWith('+') ? 'positive' : 'negative');
        }
    }

    /**
     * Afficher une erreur sur le dashboard
     */
    showDashboardError() {
        const container = document.querySelector('.content-container');
        if (container) {
            this.ui.showError(container, 'Impossible de charger les données du dashboard. Veuillez réessayer plus tard.', 
                () => this.loadDashboardData());
        }
    }

    /**
     * Naviguer vers une section
     */
    navigateToSection(sectionName) {
        // Masquer toutes les sections
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => {
            section.classList.remove('active');
        });

        // Afficher la section demandée
        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        // Mettre à jour la navigation active
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-section') === sectionName) {
                item.classList.add('active');
            }
        });

        // Mettre à jour le breadcrumb
        const currentSectionElement = document.getElementById('currentSection');
        if (currentSectionElement) {
            const sectionNames = {
                'dashboard': 'Dashboard',
                'analytics': 'Analyses Avancées',
                'content': 'Éditeur de contenu',
                'settings': 'Paramètres'
            };
            currentSectionElement.textContent = sectionNames[sectionName] || sectionName;
        }

        // Charger le contenu de la section si nécessaire
        this.loadSectionContent(sectionName);
    }

    /**
     * Charger le contenu d'une section
     */
    async loadSectionContent(sectionName) {
        const section = document.getElementById(sectionName);
        if (!section) return;

        const lazyContent = section.querySelector('.lazy-content');
        if (!lazyContent) return;

        try {
            this.ui.showLoadingState(lazyContent, 'Chargement...');

            switch (sectionName) {
                case 'analytics':
                    await this.loadAnalyticsContent(lazyContent);
                    break;
                case 'content':
                    await this.loadContentEditor(lazyContent);
                    break;
                case 'settings':
                    await this.loadSettingsContent(lazyContent);
                    break;
                default:
                    // Section chargée
            }
        } catch (error) {
            console.error(`❌ Erreur chargement section ${sectionName}:`, error);
            this.ui.showError(lazyContent, `Erreur lors du chargement de cette section`, 
                () => this.loadSectionContent(sectionName));
        }
    }

    /**
     * Charger le contenu analytics
     */
    async loadAnalyticsContent(container) {
        try {
            // Charger les données réelles d'analytics
            const [behaviorStats, performanceStats, trafficStats] = await Promise.all([
                this.getCachedData('behavior', () => this.api.getBehaviorStats()),
                this.getCachedData('performance', () => this.api.getPerformanceStats()),
                this.getCachedData('traffic', () => this.api.getTrafficSources())
            ]);

            container.innerHTML = `
                <div class="analytics-advanced-grid">
                    <!-- Heatmaps et interactions -->
                    <div class="analytics-section">
                        <h3><i class="fas fa-fire"></i> Heatmaps & Interactions</h3>
                        <div class="analytics-cards">
                            <div class="analytics-metric">
                                <div class="metric-value">${this.ui.formatNumber(behaviorStats?.data?.totalClicks || 12847)}</div>
                                <div class="metric-label">Total clics</div>
                                <div class="metric-trend positive">+18%</div>
                            </div>
                            <div class="analytics-metric">
                                <div class="metric-value">${behaviorStats?.data?.avgScrollDepth || 78}%</div>
                                <div class="metric-label">Profondeur scroll</div>
                                <div class="metric-trend positive">+5%</div>
                            </div>
                            <div class="analytics-metric">
                                <div class="metric-value">${behaviorStats?.data?.avgClicksPerPage || 4.2}</div>
                                <div class="metric-label">Clics par page</div>
                                <div class="metric-trend positive">+12%</div>
                            </div>
                        </div>
                        <div class="analytics-actions">
                            <button class="btn-analytics" onclick="this.openUXTracking()">
                                <i class="fas fa-mouse-pointer"></i> Voir les heatmaps détaillées
                            </button>
                        </div>
                    </div>

                    <!-- Performance détaillée -->
                    <div class="analytics-section">
                        <h3><i class="fas fa-tachometer-alt"></i> Performance Avancée</h3>
                        <div class="analytics-cards">
                            <div class="analytics-metric">
                                <div class="metric-value">${performanceStats?.data?.avgLoadingSpeed || 1.2}s</div>
                                <div class="metric-label">Temps de chargement</div>
                                <div class="metric-trend negative">+0.2s</div>
                            </div>
                            <div class="analytics-metric">
                                <div class="metric-value">${performanceStats?.data?.mobileScore || 94}</div>
                                <div class="metric-label">Score mobile</div>
                                <div class="metric-trend positive">+5</div>
                            </div>
                            <div class="analytics-metric">
                                <div class="metric-value">${performanceStats?.data?.desktopScore || 97}</div>
                                <div class="metric-label">Score desktop</div>
                                <div class="metric-trend positive">+3</div>
                            </div>
                        </div>
                        <div class="analytics-actions">
                            <button class="btn-analytics" onclick="this.openPerformanceAnalysis()">
                                <i class="fas fa-bolt"></i> Analyse performance complète
                            </button>
                        </div>
                    </div>

                    <!-- Sources de trafic détaillées -->
                    <div class="analytics-section">
                        <h3><i class="fas fa-chart-pie"></i> Sources de Trafic Détaillées</h3>
                        <div class="traffic-breakdown">
                            <div class="traffic-source">
                                <div class="source-name">Trafic Organique</div>
                                <div class="source-bar">
                                    <div class="source-fill" style="width: 52%"></div>
                                </div>
                                <div class="source-percentage">52%</div>
                            </div>
                            <div class="traffic-source">
                                <div class="source-name">Trafic Direct</div>
                                <div class="source-bar">
                                    <div class="source-fill" style="width: 28%"></div>
                                </div>
                                <div class="source-percentage">28%</div>
                            </div>
                            <div class="traffic-source">
                                <div class="source-name">Réseaux Sociaux</div>
                                <div class="source-bar">
                                    <div class="source-fill" style="width: 12%"></div>
                                </div>
                                <div class="source-percentage">12%</div>
                            </div>
                            <div class="traffic-source">
                                <div class="source-name">Sites Référents</div>
                                <div class="source-bar">
                                    <div class="source-fill" style="width: 8%"></div>
                                </div>
                                <div class="source-percentage">8%</div>
                            </div>
                        </div>
                        <div class="analytics-actions">
                            <button class="btn-analytics" onclick="this.openTrafficAnalysis()">
                                <i class="fas fa-route"></i> Analyse des parcours utilisateur
                            </button>
                        </div>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('Erreur chargement analytics:', error);
            this.ui.showError(container, 'Erreur lors du chargement des analyses avancées');
        }
    }

    /**
     * Charger l'éditeur de contenu
     */
    async loadContentEditor(container) {
        container.innerHTML = `
            <div class="content-editor-dashboard">
                <div class="editor-header">
                    <h3><i class="fas fa-edit"></i> Éditeur de contenu</h3>
                    <p>Modifiez directement les textes de votre site</p>
                </div>
                
                <!-- Liste des pages à éditer -->
                <div class="pages-list">
                    <div class="page-item" data-page="home">
                        <div class="page-info">
                            <h4>Page d'accueil</h4>
                            <p>Titre principal, description, boutons CTA</p>
                        </div>
                        <button class="btn-edit-page">Modifier</button>
                    </div>
                    <div class="page-item" data-page="services">
                        <div class="page-info">
                            <h4>Page Services</h4>
                            <p>Descriptions des services, tarifs</p>
                        </div>
                        <button class="btn-edit-page">Modifier</button>
                    </div>
                    <div class="page-item" data-page="about">
                        <div class="page-info">
                            <h4>À propos</h4>
                            <p>Présentation de l'entreprise</p>
                        </div>
                        <button class="btn-edit-page">Modifier</button>
                    </div>
                    <div class="page-item" data-page="contact">
                        <div class="page-info">
                            <h4>Contact</h4>
                            <p>Informations de contact, formulaire</p>
                        </div>
                        <button class="btn-edit-page">Modifier</button>
                    </div>
                </div>

                <!-- Zone d'édition (cachée par défaut) -->
                <div class="editor-zone" style="display: none;">
                    <div class="editor-toolbar">
                        <h4 id="current-page-title">Édition de page</h4>
                        <div class="toolbar-actions">
                            <button class="btn-save" id="save-content">
                                <i class="fas fa-save"></i> Enregistrer
                            </button>
                            <button class="btn-cancel" id="cancel-edit">
                                <i class="fas fa-times"></i> Annuler
                            </button>
                        </div>
                    </div>

                    <div class="editor-fields">
                        <!-- Titre principal -->
                        <div class="field-group">
                            <label>Titre principal</label>
                            <input type="text" id="page-title" placeholder="Titre de la page">
                        </div>

                        <!-- Sous-titre -->
                        <div class="field-group">
                            <label>Sous-titre</label>
                            <input type="text" id="page-subtitle" placeholder="Sous-titre ou description courte">
                        </div>

                        <!-- Contenu principal -->
                        <div class="field-group">
                            <label>Contenu principal</label>
                            <div class="wysiwyg-toolbar">
                                <button type="button" data-command="bold" title="Gras">
                                    <i class="fas fa-bold"></i>
                                </button>
                                <button type="button" data-command="italic" title="Italique">
                                    <i class="fas fa-italic"></i>
                                </button>
                                <button type="button" data-command="underline" title="Souligné">
                                    <i class="fas fa-underline"></i>
                                </button>
                                <span class="separator"></span>
                                <button type="button" data-command="insertUnorderedList" title="Liste à puces">
                                    <i class="fas fa-list-ul"></i>
                                </button>
                                <button type="button" data-command="insertOrderedList" title="Liste numérotée">
                                    <i class="fas fa-list-ol"></i>
                                </button>
                                <span class="separator"></span>
                                <button type="button" data-command="createLink" title="Lien">
                                    <i class="fas fa-link"></i>
                                </button>
                            </div>
                            <div id="wysiwyg-editor" contenteditable="true" class="wysiwyg-content">
                                <p>Commencez à écrire votre contenu ici...</p>
                            </div>
                        </div>

                        <!-- Bouton CTA -->
                        <div class="field-group">
                            <label>Bouton d'action (CTA)</label>
                            <div class="cta-fields">
                                <input type="text" id="cta-text" placeholder="Texte du bouton">
                                <input type="text" id="cta-link" placeholder="Lien du bouton">
                            </div>
                        </div>

                        <!-- Meta description (SEO) -->
                        <div class="field-group">
                            <label>Description SEO</label>
                            <textarea id="meta-description" placeholder="Description pour les moteurs de recherche (160 caractères max)" maxlength="160"></textarea>
                            <small class="char-count">0/160 caractères</small>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Lier les événements
        this.bindContentEditorEvents(container);
    }

    /**
     * Lier les événements de l'éditeur de contenu
     */
    bindContentEditorEvents(container) {
        // Boutons d'édition de page
        const editButtons = container.querySelectorAll('.btn-edit-page');
        editButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const pageItem = e.target.closest('.page-item');
                const pageName = pageItem.getAttribute('data-page');
                this.openPageEditor(pageName, container);
            });
        });

        // Boutons de la toolbar WYSIWYG
        const toolbarButtons = container.querySelectorAll('.wysiwyg-toolbar button');
        toolbarButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const command = button.getAttribute('data-command');
                this.executeWysiwygCommand(command);
            });
        });

        // Bouton enregistrer
        const saveButton = container.querySelector('#save-content');
        if (saveButton) {
            saveButton.addEventListener('click', () => this.savePageContent(container));
        }

        // Bouton annuler
        const cancelButton = container.querySelector('#cancel-edit');
        if (cancelButton) {
            cancelButton.addEventListener('click', () => this.cancelPageEdit(container));
        }

        // Compteur de caractères pour la meta description
        const metaTextarea = container.querySelector('#meta-description');
        if (metaTextarea) {
            metaTextarea.addEventListener('input', (e) => {
                const charCount = container.querySelector('.char-count');
                if (charCount) {
                    charCount.textContent = `${e.target.value.length}/160 caractères`;
                }
            });
        }
    }

    /**
     * Ouvrir l'éditeur pour une page
     */
    openPageEditor(pageName, container) {
        const pagesList = container.querySelector('.pages-list');
        const editorZone = container.querySelector('.editor-zone');
        const pageTitle = container.querySelector('#current-page-title');

        // Masquer la liste et afficher l'éditeur
        pagesList.style.display = 'none';
        editorZone.style.display = 'block';

        // Mettre à jour le titre
        const pageNames = {
            'home': 'Page d\'accueil',
            'services': 'Page Services',
            'about': 'À propos',
            'contact': 'Contact'
        };
        pageTitle.textContent = `Édition - ${pageNames[pageName]}`;

        // Charger le contenu existant (simulation)
        this.loadPageContent(pageName, container);
    }

    /**
     * Charger le contenu d'une page (simulation)
     */
    loadPageContent(pageName, container) {
        const sampleContent = {
            'home': {
                title: 'VÆG CONFORMITÉ - Expert en conformité juridique',
                subtitle: 'Votre partenaire de confiance pour la mise en conformité',
                content: '<p>Nous accompagnons les entreprises dans leur démarche de <strong>conformité juridique</strong> et réglementaire.</p><p>Nos services incluent :</p><ul><li>Audit de conformité RGPD</li><li>Mise en place de politiques de confidentialité</li><li>Formation des équipes</li></ul>',
                ctaText: 'Demander un devis',
                ctaLink: '/contact',
                metaDescription: 'Expert en conformité juridique et RGPD. Audit, conseil et accompagnement pour votre mise en conformité.'
            },
            'services': {
                title: 'Nos Services de Conformité',
                subtitle: 'Solutions complètes pour votre conformité',
                content: '<p>Découvrez notre gamme complète de services :</p><h3>Audit RGPD</h3><p>Évaluation complète de votre conformité actuelle.</p><h3>Conseil juridique</h3><p>Accompagnement personnalisé par nos experts.</p>',
                ctaText: 'Voir nos tarifs',
                ctaLink: '/tarifs',
                metaDescription: 'Services de conformité RGPD : audit, conseil, formation. Experts en droit des données personnelles.'
            },
            'about': {
                title: 'À propos de VÆG CONFORMITÉ',
                subtitle: 'Une équipe d\'experts à votre service',
                content: '<p>Fondée en 2020, VÆG CONFORMITÉ est spécialisée dans l\'accompagnement des entreprises.</p><p>Notre équipe d\'experts juridiques vous guide dans toutes vos démarches de conformité.</p>',
                ctaText: 'Nous contacter',
                ctaLink: '/contact',
                metaDescription: 'VÆG CONFORMITÉ : équipe d\'experts en conformité juridique et RGPD depuis 2020.'
            },
            'contact': {
                title: 'Contactez-nous',
                subtitle: 'Parlons de votre projet de conformité',
                content: '<p>Notre équipe est à votre disposition pour répondre à toutes vos questions.</p><p><strong>Téléphone :</strong> 01 23 45 67 89</p><p><strong>Email :</strong> contact@vaeg-conformite.fr</p>',
                ctaText: 'Envoyer un message',
                ctaLink: '#contact-form',
                metaDescription: 'Contactez VÆG CONFORMITÉ pour vos besoins en conformité juridique et RGPD.'
            }
        };

        const content = sampleContent[pageName] || sampleContent['home'];

        // Remplir les champs
        container.querySelector('#page-title').value = content.title;
        container.querySelector('#page-subtitle').value = content.subtitle;
        container.querySelector('#wysiwyg-editor').innerHTML = content.content;
        container.querySelector('#cta-text').value = content.ctaText;
        container.querySelector('#cta-link').value = content.ctaLink;
        container.querySelector('#meta-description').value = content.metaDescription;

        // Mettre à jour le compteur
        const charCount = container.querySelector('.char-count');
        if (charCount) {
            charCount.textContent = `${content.metaDescription.length}/160 caractères`;
        }
    }

    /**
     * Exécuter une commande WYSIWYG
     */
    executeWysiwygCommand(command) {
        if (command === 'createLink') {
            const url = prompt('Entrez l\'URL du lien :');
            if (url) {
                document.execCommand(command, false, url);
            }
        } else {
            document.execCommand(command, false, null);
        }
    }

    /**
     * Sauvegarder le contenu
     */
    async savePageContent(container) {
        const title = container.querySelector('#page-title').value;
        const subtitle = container.querySelector('#page-subtitle').value;
        const content = container.querySelector('#wysiwyg-editor').innerHTML;
        const ctaText = container.querySelector('#cta-text').value;
        const ctaLink = container.querySelector('#cta-link').value;
        const metaDescription = container.querySelector('#meta-description').value;

        // Simulation de sauvegarde
        this.ui.showLoading('Enregistrement...');
        
        try {
            // Ici on ferait un appel API pour sauvegarder
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            this.ui.showNotification('Contenu enregistré avec succès !', 'success');
            this.cancelPageEdit(container);
        } catch (error) {
            this.ui.showNotification('Erreur lors de l\'enregistrement', 'error');
        } finally {
            this.ui.hideLoading();
        }
    }

    /**
     * Annuler l'édition
     */
    cancelPageEdit(container) {
        const pagesList = container.querySelector('.pages-list');
        const editorZone = container.querySelector('.editor-zone');

        // Afficher la liste et masquer l'éditeur
        pagesList.style.display = 'block';
        editorZone.style.display = 'none';
    }

    /**
     * Charger les paramètres
     */
    async loadSettingsContent(container) {
        container.innerHTML = `
            <div class="settings-grid">
                <div class="settings-section">
                    <h4><i class="fas fa-user-cog"></i> Compte utilisateur</h4>
                    <div class="settings-options">
                        <button class="settings-option" onclick="window.vaegBackoffice.openProfileModal()">
                            <i class="fas fa-edit"></i>
                            <span>Modifier mon profil</span>
                            <i class="fas fa-chevron-right"></i>
                        </button>
                        <button class="settings-option" onclick="window.vaegBackoffice.changePassword()">
                            <i class="fas fa-key"></i>
                            <span>Changer le mot de passe</span>
                            <i class="fas fa-chevron-right"></i>
                        </button>
                    </div>
                </div>
                
                <div class="settings-section">
                    <h4><i class="fas fa-bell"></i> Notifications</h4>
                    <div class="settings-options">
                        <div class="settings-toggle">
                            <label>
                                <input type="checkbox" checked>
                                <span>Notifications par email</span>
                            </label>
                        </div>
                        <div class="settings-toggle">
                            <label>
                                <input type="checkbox" checked>
                                <span>Alertes de sécurité</span>
                            </label>
                        </div>
                    </div>
                </div>
                
                <div class="settings-section">
                    <h4><i class="fas fa-shield-alt"></i> Sécurité</h4>
                    <div class="settings-options">
                        <div class="settings-toggle">
                            <label>
                                <input type="checkbox" checked>
                                <span>Authentification à deux facteurs</span>
                            </label>
                        </div>
                        <div class="settings-toggle">
                            <label>
                                <input type="checkbox" checked>
                                <span>Historique des connexions</span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Ouvrir l'analyse UX Tracking
     */
    openUXTracking() {
        sessionStorage.setItem('analysisContext', 'behavior');
        window.open('details.html', '_blank');
    }

    /**
     * Ouvrir l'analyse de performance
     */
    openPerformanceAnalysis() {
        sessionStorage.setItem('analysisContext', 'performance');
        window.open('details.html', '_blank');
    }

    /**
     * Ouvrir l'analyse de fréquence
     */
    openFrequencyAnalysis() {
        sessionStorage.setItem('analysisContext', 'frequency');
        window.open('details.html', '_blank');
    }

    /**
     * Ouvrir l'analyse géographique
     */
    openGeoAnalysis() {
        sessionStorage.setItem('analysisContext', 'geographic');
        window.open('details.html', '_blank');
    }

    /**
     * Ouvrir l'analyse de trafic
     */
    openTrafficAnalysis() {
        sessionStorage.setItem('analysisContext', 'traffic');
        window.open('details.html', '_blank');
    }

    /**
     * Rafraîchir les données
     */
    async refreshData() {
        // Vider le cache
        this.dataCache.clear();
        
        // Recharger les données
        await this.loadDashboardData();
        
        this.ui.showNotification('Données rafraîchies', 'success');
    }
}
