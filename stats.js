let charts = {};

async function loadStats(year = 2024) {
    try {
        const loadingSpinner = document.createElement('div');
        loadingSpinner.className = 'loading-spinner';
        loadingSpinner.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Chargement...';
        document.body.appendChild(loadingSpinner);

        const response = await fetch(`stats_api.php?year=${year}`);
        if (!response.ok) {
            throw new Error(`Erreur HTTP ${response.status}: ${response.statusText}`);
        }
        const data = await response.json();

        loadingSpinner.remove();

        document.getElementById('projets_actifs').textContent = data.kpi.projets_actifs;
        document.getElementById('da_engages').textContent = data.kpi.da_engages;
        document.getElementById('taux_realisation').textContent = data.kpi.taux_realisation;
        document.getElementById('projets_retard').textContent = data.kpi.projets_retard;

        document.getElementById('projets_actifs_trend').innerHTML = `<i class="fas fa-arrow-up"></i> ${data.kpi.projets_actifs > 0 ? 'Augmentation' : 'Stable'}`;
        document.getElementById('da_engages_trend').innerHTML = `<i class="fas fa-arrow-up"></i> ${data.kpi.da_engages !== '0.0M' ? 'Augmentation' : 'Stable'}`;
        document.getElementById('taux_realisation_trend').innerHTML = `<i class="fas fa-arrow-down"></i> ${data.kpi.taux_realisation !== '0%' ? 'Variation' : 'Stable'}`;
        document.getElementById('projets_retard_trend').innerHTML = `<i class="fas fa-minus"></i> ${data.kpi.projets_retard > 0 ? 'Retards détectés' : 'Stable'}`;

        Object.values(charts).forEach(chart => chart.destroy());

        const monthlyCtx = document.getElementById('monthlyProgressChart').getContext('2d');
        charts.monthlyProgress = new Chart(monthlyCtx, {
            type: 'bar',
            data: {
                labels: data.monthly_progress.map(item => item.month),
                datasets: [
                    {
                        label: 'Planifié',
                        data: data.monthly_progress.map(item => item.planifie),
                        backgroundColor: '#0056b3',
                        borderColor: '#004494',
                        borderWidth: 1
                    },
                    {
                        label: 'Réalisé',
                        data: data.monthly_progress.map(item => item.realise),
                        backgroundColor: '#ffc107',
                        borderColor: '#e0a800',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Nombre de projets' }
                    }
                }
            }
        });

        const locationCtx = document.getElementById('locationDistributionChart').getContext('2d');
        charts.locationDistribution = new Chart(locationCtx, {
            type: 'doughnut',
            data: {
                labels: data.location_distribution.map(item => item.localisation),
                datasets: [{
                    data: data.location_distribution.map(item => item.count),
                    backgroundColor: ['#0056b3', '#17a2b8', '#28a745', '#ffc107', '#dc3545'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { position: 'right' } }
            }
        });

        const typesCtx = document.getElementById('projectTypesChart').getContext('2d');
        charts.projectTypes = new Chart(typesCtx, {
            type: 'pie',
            data: {
                labels: data.project_types.map(item => item.type_installation),
                datasets: [{
                    data: data.project_types.map(item => item.count),
                    backgroundColor: ['#0056b3', '#17a2b8', '#28a745', '#ffc107'],
                    borderWidth: 1
                }]
            },
            options: { responsive: true }
        });

        const statusCtx = document.getElementById('projectStatusChart').getContext('2d');
        charts.projectStatus = new Chart(statusCtx, {
            type: 'polarArea',
            data: {
                labels: data.project_status.map(item => item.situation),
                datasets: [{
                    data: data.project_status.map(item => item.count),
                    backgroundColor: ['#28a745', '#17a2b8', '#dc3545', '#6c757d'],
                    borderWidth: 1
                }]
            },
            options: { responsive: true }
        });

        const budgetCtx = document.getElementById('budgetChart').getContext('2d');
        charts.budget = new Chart(budgetCtx, {
            type: 'line',
            data: {
                labels: ['Q1', 'Q2', 'Q3', 'Q4'],
                datasets: [
                    {
                        label: 'Budget (en millions DA)',
                        data: data.budget_data.quarterly.map(item => item.budget_alloue / 1000000),
                        borderColor: '#0056b3',
                        backgroundColor: 'rgba(0, 86, 179, 0.1)',
                        fill: true,
                        tension: 0.3
                    },
                    {
                        label: 'Dépenses (en millions DA)',
                        data: data.budget_data.quarterly.map(item => item.montant_payee / 1000000),
                        borderColor: '#28a745',
                        backgroundColor: 'rgba(40, 167, 69, 0.1)',
                        fill: true,
                        tension: 0.3
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Montant (en millions DA)' }
                    }
                }
            }
        });

        const tbody = document.getElementById('indicateursTable');
        tbody.innerHTML = data.indicateurs.map(item => `
            <tr>
                <td>${item.indicateur}</td>
                <td>${item.valeur}</td>
                <td>${item.cible}</td>
                <td><div class="progress-bar" style="width: ${item.atteinte}%"></div></td>
                <td><i class="fas fa-arrow-${item.tendance === 'up' ? 'up' : item.tendance === 'down' ? 'down' : 'minus'} text-${item.tendance === 'up' ? 'success' : item.tendance === 'down' ? 'danger' : 'warning'}"></i></td>
            </tr>
        `).join('');

    } catch (error) {
        console.error('Erreur:', error);
        alert(`Impossible de charger les données : ${error.message}`);
        document.querySelector('.loading-spinner')?.remove();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadStats();
    document.getElementById('stats-year').addEventListener('change', (e) => {
        loadStats(e.target.value);
    });
    document.querySelector('.btn-outline').addEventListener('click', () => {
        const year = document.getElementById('stats-year').value;
        window.location.href = `stats_api.php?year=${year}&export=csv`;
    });
});