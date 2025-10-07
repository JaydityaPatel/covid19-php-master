// COVID-19 India Dashboard JavaScript

class COVIDDashboard {
    constructor() {
        this.apiBaseUrl = 'https://api.covid19india.org';
        this.charts = {};
        this.stateData = [];
        this.lastUpdated = null;
        
        this.init();
    }

    async init() {
        try {
            await this.loadData();
            this.setupEventListeners();
            this.startAutoRefresh();
        } catch (error) {
            console.error('Error initializing dashboard:', error);
            this.showError('Failed to load COVID-19 data. Please try again later.');
        }
    }

    async loadData() {
        this.showLoading();
        
        try {
            // Try multiple API endpoints for better reliability
            const endpoints = [
                'https://api.covid19india.org/v4/data.json',
                'https://data.covid19india.org/data.json',
                'https://api.covid19india.org/data.json',
                'https://api.covid19india.org/v3/data.json'
            ];
            
            let statsData = null;
            
            // Try each endpoint with timeout
            for (const endpoint of endpoints) {
                try {
                    console.log(`Trying endpoint: ${endpoint}`);
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
                    
                    const response = await fetch(endpoint, {
                        signal: controller.signal,
                        headers: {
                            'Accept': 'application/json',
                            'Content-Type': 'application/json'
                        }
                    });
                    
                    clearTimeout(timeoutId);
                    
                    if (response.ok) {
                        statsData = await response.json();
                        console.log('Successfully loaded data from:', endpoint);
                        break;
                    } else {
                        console.log(`HTTP error ${response.status} from ${endpoint}`);
                    }
                } catch (e) {
                    console.log(`Failed to load from ${endpoint}:`, e.message);
                    continue;
                }
            }
            
            // If no API works, use mock data
            if (!statsData) {
                console.log('All APIs failed, using mock data');
                this.loadMockData();
                return;
            }
            
            this.processData(statsData);
            this.updateUI();
            this.createCharts();
            
        } catch (error) {
            console.error('Error loading data:', error);
            this.loadMockData();
        }
    }

    processData(statsData) {
        console.log('Processing data:', statsData);
        
        // Handle different API response formats
        let totalData, stateData, timeSeriesData;
        
        if (statsData.statewise && statsData.statewise[0]) {
            // Old API format (data.json)
            totalData = statsData.statewise[0];
            stateData = statsData.statewise.slice(1); // Exclude total
            timeSeriesData = statsData.cases_time_series || [];
        } else if (statsData.data && statsData.data.summary) {
            // New API format (v4/data.json)
            totalData = statsData.data.summary;
            stateData = Object.values(statsData.data.regional || {});
            timeSeriesData = statsData.data.timeline || [];
        } else if (statsData.TT && statsData.TT.total) {
            // Alternative format
            totalData = statsData.TT.total;
            stateData = Object.entries(statsData)
                .filter(([key, value]) => key !== 'TT' && value.total)
                .map(([key, value]) => ({
                    state: value.meta?.name || key,
                    ...value.total
                }));
            timeSeriesData = [];
        } else {
            console.log('Unknown data format, using mock data');
            this.loadMockData();
            return;
        }
        
        // Process main statistics with better fallbacks
        this.totalStats = {
            confirmed: parseInt(totalData.confirmed || totalData.total?.confirmed || 0) || 0,
            active: parseInt(totalData.active || totalData.total?.active || 0) || 0,
            recovered: parseInt(totalData.recovered || totalData.total?.recovered || 0) || 0,
            deceased: parseInt(totalData.deaths || totalData.deceased || totalData.total?.deceased || 0) || 0,
            confirmedChange: parseInt(totalData.deltaconfirmed || totalData.delta?.confirmed || 0) || 0,
            activeChange: parseInt(totalData.deltaactive || totalData.delta?.active || 0) || 0,
            recoveredChange: parseInt(totalData.deltarecovered || totalData.delta?.recovered || 0) || 0,
            deceasedChange: parseInt(totalData.deltadeaths || totalData.delta?.deceased || 0) || 0
        };

        // Process state-wise data with better filtering
        this.stateData = stateData
            .filter(state => {
                const stateName = state.state || state.meta?.name || '';
                return stateName && 
                       stateName !== 'State Unassigned' && 
                       stateName !== 'Total' && 
                       stateName !== 'TT' &&
                       stateName.length > 0;
            })
            .map(state => ({
                state: state.state || state.meta?.name || 'Unknown',
                confirmed: parseInt(state.confirmed || state.total?.confirmed || 0) || 0,
                active: parseInt(state.active || state.total?.active || 0) || 0,
                recovered: parseInt(state.recovered || state.total?.recovered || 0) || 0,
                deceased: parseInt(state.deaths || state.deceased || state.total?.deceased || 0) || 0
            }))
            .filter(state => state.confirmed > 0) // Only include states with data
            .sort((a, b) => b.confirmed - a.confirmed);

        // Process time series data for charts
        this.timeSeriesData = timeSeriesData || [];
        this.lastUpdated = totalData.lastupdatedtime || new Date().toISOString();
        
        console.log('Processed stats:', this.totalStats);
        console.log('Processed states:', this.stateData.length);
        console.log('Time series data points:', this.timeSeriesData.length);
    }

    loadMockData() {
        console.log('Loading mock data for demonstration');
        
        // Mock data for demonstration when API is not available
        this.totalStats = {
            confirmed: 45000000,
            active: 150000,
            recovered: 44000000,
            deceased: 535000,
            confirmedChange: 1200,
            activeChange: -500,
            recoveredChange: 1500,
            deceasedChange: 25
        };

        this.stateData = [
            { state: 'Maharashtra', confirmed: 8000000, active: 25000, recovered: 7800000, deceased: 175000 },
            { state: 'Kerala', confirmed: 6500000, active: 20000, recovered: 6400000, deceased: 80000 },
            { state: 'Karnataka', confirmed: 4000000, active: 15000, recovered: 3900000, deceased: 40000 },
            { state: 'Tamil Nadu', confirmed: 3500000, active: 12000, recovered: 3400000, deceased: 38000 },
            { state: 'Andhra Pradesh', confirmed: 2300000, active: 8000, recovered: 2250000, deceased: 20000 },
            { state: 'Uttar Pradesh', confirmed: 2100000, active: 7000, recovered: 2050000, deceased: 25000 },
            { state: 'West Bengal', confirmed: 1800000, active: 6000, recovered: 1750000, deceased: 20000 },
            { state: 'Delhi', confirmed: 1900000, active: 5000, recovered: 1850000, deceased: 25000 },
            { state: 'Odisha', confirmed: 1200000, active: 4000, recovered: 1180000, deceased: 8000 },
            { state: 'Rajasthan', confirmed: 1000000, active: 3000, recovered: 980000, deceased: 17000 },
            { state: 'Gujarat', confirmed: 1200000, active: 3500, recovered: 1160000, deceased: 15000 },
            { state: 'Madhya Pradesh', confirmed: 1000000, active: 2500, recovered: 970000, deceased: 25000 },
            { state: 'Haryana', confirmed: 800000, active: 2000, recovered: 780000, deceased: 18000 },
            { state: 'Bihar', confirmed: 750000, active: 1800, recovered: 730000, deceased: 20000 },
            { state: 'Punjab', confirmed: 700000, active: 1500, recovered: 680000, deceased: 18500 }
        ];

        this.timeSeriesData = this.generateMockTimeSeries();
        this.lastUpdated = new Date().toISOString();
        
        console.log('Mock data loaded successfully');
        this.updateUI();
        this.createCharts();
    }

    generateMockTimeSeries() {
        const data = [];
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 30);
        
        for (let i = 0; i < 30; i++) {
            const date = new Date(startDate);
            date.setDate(date.getDate() + i);
            
            data.push({
                date: date.toISOString().split('T')[0],
                dailyconfirmed: Math.floor(Math.random() * 2000) + 500,
                dailyrecovered: Math.floor(Math.random() * 1500) + 400,
                dailydeceased: Math.floor(Math.random() * 50) + 10
            });
        }
        
        return data;
    }

    updateUI() {
        // Update main statistics
        this.updateElement('confirmed', this.formatNumber(this.totalStats.confirmed));
        this.updateElement('active', this.formatNumber(this.totalStats.active));
        this.updateElement('recovered', this.formatNumber(this.totalStats.recovered));
        this.updateElement('deceased', this.formatNumber(this.totalStats.deceased));

        // Update change indicators
        this.updateChangeElement('confirmedChange', this.totalStats.confirmedChange);
        this.updateChangeElement('activeChange', this.totalStats.activeChange);
        this.updateChangeElement('recoveredChange', this.totalStats.recoveredChange);
        this.updateChangeElement('deceasedChange', this.totalStats.deceasedChange);

        // Update last updated time
        const lastUpdatedElement = document.getElementById('lastUpdated');
        if (lastUpdatedElement) {
            lastUpdatedElement.textContent = `Last updated: ${this.formatDate(this.lastUpdated)}`;
        }

        // Update states table
        this.updateStatesTable();
    }

    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
            this.animateNumber(element);
        }
    }

    updateChangeElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            const isPositive = value >= 0;
            element.textContent = `${isPositive ? '+' : ''}${this.formatNumber(value)}`;
            element.className = `stat-change ${isPositive ? 'positive' : 'negative'}`;
        }
    }

    updateStatesTable() {
        const tbody = document.getElementById('statesTableBody');
        if (!tbody) return;

        tbody.innerHTML = '';
        
        this.stateData.forEach(state => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${state.state}</td>
                <td>${this.formatNumber(state.confirmed)}</td>
                <td>${this.formatNumber(state.active)}</td>
                <td>${this.formatNumber(state.recovered)}</td>
                <td>${this.formatNumber(state.deceased)}</td>
            `;
            tbody.appendChild(row);
        });
    }

    createCharts() {
        this.createDailyCasesChart();
        // State chart will be created when user switches to chart view
    }

    createDailyCasesChart() {
        const ctx = document.getElementById('dailyCasesChart');
        if (!ctx) return;

        const labels = this.timeSeriesData.map(item => 
            new Date(item.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
        );
        
        const confirmedData = this.timeSeriesData.map(item => item.dailyconfirmed || item.confirmed || 0);
        const recoveredData = this.timeSeriesData.map(item => item.dailyrecovered || item.recovered || 0);
        const deceasedData = this.timeSeriesData.map(item => item.dailydeceased || item.deceased || 0);

        this.charts.dailyCases = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Confirmed',
                        data: confirmedData,
                        borderColor: '#ff6b6b',
                        backgroundColor: 'rgba(255, 107, 107, 0.1)',
                        tension: 0.4,
                        fill: true,
                        borderWidth: 3
                    },
                    {
                        label: 'Recovered',
                        data: recoveredData,
                        borderColor: '#4ecdc4',
                        backgroundColor: 'rgba(78, 205, 196, 0.1)',
                        tension: 0.4,
                        fill: true,
                        borderWidth: 3
                    },
                    {
                        label: 'Deceased',
                        data: deceasedData,
                        borderColor: '#95a5a6',
                        backgroundColor: 'rgba(149, 165, 166, 0.1)',
                        tension: 0.4,
                        fill: true,
                        borderWidth: 3
                    }
                ]
            },
            options: {
                responsive: false,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: '#ffffff',
                            font: {
                                family: 'Poppins',
                                size: 10
                            }
                        }
                    },
                    title: {
                        display: false
                    },
                    tooltip: {
                        enabled: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(255,255,255,0.1)'
                        },
                        ticks: {
                            color: '#ffffff',
                            font: {
                                family: 'Poppins',
                                size: 9
                            }
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(255,255,255,0.1)'
                        },
                        ticks: {
                            color: '#ffffff',
                            font: {
                                family: 'Poppins',
                                size: 9
                            }
                        }
                    }
                },
                elements: {
                    point: {
                        hoverRadius: 0,
                        radius: 0
                    },
                    line: {
                        tension: 0.4
                    }
                }
            }
        });
    }

    createStateChart() {
        const ctx = document.getElementById('stateChart');
        if (!ctx) return;

        const topStates = this.stateData.slice(0, 10);
        const labels = topStates.map(state => state.state);
        const data = topStates.map(state => state.confirmed);

        this.charts.stateChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: [
                        '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57',
                        '#ff9ff3', '#54a0ff', '#5f27cd', '#00d2d3', '#ff9f43'
                    ],
                    borderWidth: 3,
                    borderColor: 'rgba(255, 255, 255, 0.2)'
                }]
            },
            options: {
                responsive: false,
                maintainAspectRatio: true,
                aspectRatio: 1,
                interaction: {
                    intersect: false
                },
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            usePointStyle: true,
                            color: '#ffffff',
                            font: {
                                family: 'Poppins',
                                size: 9
                            }
                        }
                    },
                    tooltip: {
                        enabled: false
                    }
                },
                elements: {
                    arc: {
                        hoverBorderWidth: 0,
                        hoverBorderColor: 'transparent'
                    }
                }
            }
        });
    }

    setupEventListeners() {
        // State search functionality
        const searchInput = document.getElementById('stateSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterStates(e.target.value);
            });
        }

        // View toggle functionality
        const tableViewBtn = document.getElementById('tableViewBtn');
        const chartViewBtn = document.getElementById('chartViewBtn');
        const tableView = document.getElementById('tableView');
        const chartView = document.getElementById('chartView');

        if (tableViewBtn && chartViewBtn && tableView && chartView) {
            tableViewBtn.addEventListener('click', () => {
                tableViewBtn.classList.add('active');
                chartViewBtn.classList.remove('active');
                tableView.style.display = 'block';
                chartView.style.display = 'none';
            });

            chartViewBtn.addEventListener('click', () => {
                chartViewBtn.classList.add('active');
                tableViewBtn.classList.remove('active');
                tableView.style.display = 'none';
                chartView.style.display = 'block';
                
                // Recreate chart if it doesn't exist
                if (!this.charts.stateChart) {
                    this.createStateChart();
                }
            });
        }

        // Refresh button (if added)
        const refreshButton = document.querySelector('.refresh-btn');
        if (refreshButton) {
            refreshButton.addEventListener('click', () => {
                this.loadData();
            });
        }
    }

    filterStates(searchTerm) {
        const rows = document.querySelectorAll('#statesTableBody tr');
        const term = searchTerm.toLowerCase();

        rows.forEach(row => {
            const stateName = row.cells[0].textContent.toLowerCase();
            if (stateName.includes(term)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    }

    startAutoRefresh() {
        // Refresh data every 5 minutes
        setInterval(() => {
            this.loadData();
        }, 5 * 60 * 1000);
    }

    animateNumber(element) {
        const finalValue = parseInt(element.textContent.replace(/,/g, ''));
        const duration = 1000;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const currentValue = Math.floor(progress * finalValue);
            element.textContent = this.formatNumber(currentValue);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    formatNumber(num) {
        return new Intl.NumberFormat('en-IN').format(num);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    showLoading() {
        const elements = ['confirmed', 'active', 'recovered', 'deceased'];
        elements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.innerHTML = '<div class="loading"></div>';
            }
        });
    }

    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = `
            background: #e74c3c;
            color: white;
            padding: 1rem;
            border-radius: 8px;
            margin: 1rem 0;
            text-align: center;
        `;
        errorDiv.textContent = message;
        
        const main = document.querySelector('.main');
        if (main) {
            main.insertBefore(errorDiv, main.firstChild);
        }
    }

    loadNews() {
        // Mock news data
        const newsData = [
            {
                title: "COVID-19 Vaccination Drive Continues Across India",
                description: "The nationwide vaccination campaign has reached significant milestones with over 2 billion doses administered.",
                date: "2024-01-15",
                source: "Ministry of Health"
            },
            {
                title: "New Variant Monitoring and Prevention Measures",
                description: "Health authorities are closely monitoring new variants and implementing necessary preventive measures.",
                date: "2024-01-14",
                source: "WHO India"
            },
            {
                title: "COVID-19 Testing Facilities Expanded",
                description: "Additional testing centers have been set up across rural areas to ensure better coverage.",
                date: "2024-01-13",
                source: "Health Department"
            },
            {
                title: "Mental Health Support During Pandemic",
                description: "New initiatives launched to provide mental health support to those affected by the pandemic.",
                date: "2024-01-12",
                source: "Mental Health Authority"
            }
        ];

        const newsGrid = document.getElementById('newsGrid');
        if (newsGrid) {
            newsGrid.innerHTML = '';
            
            newsData.forEach(news => {
                const newsItem = document.createElement('div');
                newsItem.className = 'news-item';
                newsItem.innerHTML = `
                    <h3>${news.title}</h3>
                    <p>${news.description}</p>
                    <div class="news-meta">
                        <span>${news.source}</span>
                        <span>${this.formatDate(news.date)}</span>
                    </div>
                `;
                newsGrid.appendChild(newsItem);
            });
        }
    }
}

// Initialize the dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const dashboard = new COVIDDashboard();
    
    // Load news after a short delay
    setTimeout(() => {
        dashboard.loadNews();
    }, 1000);
});

// Add some utility functions
window.COVDDashboard = {
    formatNumber: (num) => new Intl.NumberFormat('en-IN').format(num),
    formatDate: (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
};
