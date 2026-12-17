document.addEventListener("DOMContentLoaded", () => {
    // Données de démonstration pour les projets d'électrification
    const projectsData = [
      {
        id: "ELEC-2024-001",
        title: "Électrification rurale - Oued Zenati",
        type: "Puits profond",
        location: "Oued Zenati",
        budget: 45000000,
        progress: 75,
        status: "in-progress",
        beneficiaries: 120,
        endDate: "2024-09-30",
        coordinates: { lat: 36.4116, lng: 7.5682 },
      },
      {
        id: "ELEC-2024-002",
        title: "Raccordement agricole - Bouchegouf",
        type: "Étable",
        location: "Bouchegouf",
        budget: 28000000,
        progress: 100,
        status: "completed",
        beneficiaries: 45,
        endDate: "2024-05-15",
        coordinates: { lat: 36.4667, lng: 7.7333 },
      },
      {
        id: "ELEC-2024-003",
        title: "Installation solaire - Héliopolis",
        type: "Forage",
        location: "Héliopolis",
        budget: 65000000,
        progress: 30,
        status: "in-progress",
        beneficiaries: 200,
        endDate: "2024-11-30",
        coordinates: { lat: 36.5036, lng: 7.4428 },
      },
      {
        id: "ELEC-2024-004",
        title: "Réseau électrique - Aïn Makhlouf",
        type: "Entrepôt",
        location: "Aïn Makhlouf",
        budget: 38000000,
        progress: 0,
        status: "planned",
        beneficiaries: 80,
        endDate: "2024-12-31",
        coordinates: { lat: 36.2539, lng: 7.9436 },
      },
    ]
  
    // Variables globales
    let map
    let markers = []
    // Définir la fonction de callback pour le chargement des marqueurs
window.loadProjectMarkersCallback = function() {
  clearMarkers();
  projectsData.forEach((project) => {
      if (project.coordinates) {
          addMarker(project);
      }
  });
  
  // Ajuster la vue pour afficher tous les marqueurs
  if (markers.length > 0 && window.google) {
      const bounds = new google.maps.LatLngBounds();
      markers.forEach((marker) => {
          bounds.extend(marker.getPosition());
      });
      map.fitBounds(bounds);
      
      // Si un seul marqueur, zoomer un peu plus
      if (markers.length === 1) {
          setTimeout(() => {
              map.setZoom(14);
          }, 500);
      }
  }
};

// Fonction pour ajouter un marqueur
function addMarker(project) {
  if (!window.google || !map) return;

  const marker = new google.maps.Marker({
      position: project.coordinates,
      map: map,
      title: project.title,
      animation: google.maps.Animation.DROP,
  });

  // Créer une info-bulle
  const infoWindow = new google.maps.InfoWindow({
      content: `
          <div style="padding: 10px;">
              <h3 style="margin: 0 0 5px 0; color: #2d4f4f;">${project.title}</h3>
              <p style="margin: 0 0 5px 0;"><strong>Localité:</strong> ${project.location}</p>
              <p style="margin: 0 0 5px 0;"><strong>Type:</strong> ${project.type}</p>
              <p style="margin: 0 0 5px 0;"><strong>Statut:</strong> ${getStatusText(project.status)}</p>
          </div>
      `,
  });

  // Ajouter un événement click au marqueur
  marker.addListener("click", () => {
      infoWindow.open(map, marker);
  });

  markers.push(marker);
  return marker;
}

// Fonction pour effacer tous les marqueurs
function clearMarkers() {
  markers.forEach((marker) => {
      marker.setMap(null);
  });
  markers = [];
}
    const google = window.google
  
    // Initialisation
    loadProjects()
    updateStatsCards()
    setupEventListeners()
  
    function loadProjects() {
      const tableBody = document.getElementById("projects-table-body")
      tableBody.innerHTML = ""
  
      projectsData.forEach((project) => {
        const row = document.createElement("tr")
        row.innerHTML = `
                  <td>${project.id}</td>
                  <td>${project.title}</td>
                  <td>${project.location}</td>
                  <td>${project.type}</td>
                  <td>${formatNumber(project.budget)} DA</td>
                  <td>
                      <div class="progress-container">
                          <div class="progress-bar" style="width: ${project.progress}%"></div>
                      </div>
                      <small>${project.progress}%</small>
                  </td>
                  <td>${project.beneficiaries}</td>
                  <td>${formatDate(project.endDate)}</td>
                  <td>
                      <span class="status-badge status-${project.status}">
                          ${getStatusText(project.status)}
                      </span>
                  </td>
                  <td>
                      <div class="action-buttons">
                          <button class="action-btn view-btn" data-id="${project.id}" title="Voir les détails">
                              <i class="fas fa-eye"></i>
                          </button>
                          <button class="action-btn map-btn" data-id="${project.id}" title="Voir sur la carte">
                              <i class="fas fa-map-marker-alt"></i>
                          </button>
                      </div>
                  </td>
              `
        tableBody.appendChild(row)
      })
  
      // Ajouter les événements aux boutons
      document.querySelectorAll(".view-btn").forEach((btn) => {
        btn.addEventListener("click", function () {
          const projectId = this.getAttribute("data-id")
          showProjectDetails(projectId)
          // Animation du bouton
          this.classList.add("active")
          setTimeout(() => {
            this.classList.remove("active")
          }, 300)
        })
      })
  
      document.querySelectorAll(".map-btn").forEach((btn) => {
        btn.addEventListener("click", function () {
          const projectId = this.getAttribute("data-id")
          showProjectOnMap(projectId)
          // Animation du bouton
          this.classList.add("active")
          setTimeout(() => {
            this.classList.remove("active")
          }, 300)
        })
      })
    }
  
    function setupEventListeners() {
      // Bouton Vue Carte
      document.getElementById("map-view-btn").addEventListener("click", showAllProjectsOnMap)
  
      // Bouton Nouveau Projet
      document.getElementById("new-project-btn").addEventListener("click", openNewProjectModal)
  
      // Bouton d'exportation
      document.getElementById("export-btn").addEventListener("click", exportProjects)
  
      // Filtres
      document.getElementById("subdivision").addEventListener("change", filterProjects)
      document.getElementById("type").addEventListener("change", filterProjects)
      document.querySelector(".search-box input").addEventListener("input", filterProjects)
  
      // Fermeture des modales
      document.querySelectorAll(".close-modal").forEach((btn) => {
        btn.addEventListener("click", function () {
          const modal = this.closest(".modal-overlay")
          if (modal) {
            modal.classList.add("hidden")
          }
        })
      })
  
      // Bouton d'annulation du formulaire
      document.getElementById("cancel-project").addEventListener("click", () => {
        document.getElementById("new-project-modal").classList.add("hidden")
      })
  
      // Soumission du formulaire
      document.getElementById("project-form").addEventListener("submit", (e) => {
        e.preventDefault()
        saveProject()
      })
    }
  
    function filterProjects() {
      const subdivision = document.getElementById("subdivision").value.toLowerCase()
      const type = document.getElementById("type").value.toLowerCase()
      const searchTerm = document.querySelector(".search-box input").value.toLowerCase()
  
      const rows = document.querySelectorAll("#projects-table-body tr")
  
      rows.forEach((row) => {
        const cells = row.querySelectorAll("td")
        const rowSubdivision = cells[2].textContent.toLowerCase()
        const rowType = cells[3].textContent.toLowerCase()
        const rowTitle = cells[1].textContent.toLowerCase()
        const rowId = cells[0].textContent.toLowerCase()
  
        const matchesSubdivision = subdivision === "" || rowSubdivision.includes(subdivision)
        const matchesType = type === "" || rowType.includes(type)
        const matchesSearch = searchTerm === "" || rowTitle.includes(searchTerm) || rowId.includes(searchTerm)
  
        if (matchesSubdivision && matchesType && matchesSearch) {
          row.style.display = ""
        } else {
          row.style.display = "none"
        }
      })
    }
  
    function updateStatsCards() {
      const completedProjects = projectsData.filter((p) => p.status === "completed").length
      const inProgressProjects = projectsData.filter((p) => p.status === "in-progress").length
      const totalBeneficiaries = projectsData.reduce((sum, p) => sum + p.beneficiaries, 0)
      const totalBudget = projectsData.reduce((sum, p) => sum + p.budget, 0)
  
      document.querySelector(".stat-card:nth-child(1) .stat-value").textContent = completedProjects
      document.querySelector(".stat-card:nth-child(2) .stat-value").textContent = inProgressProjects
      document.querySelector(".stat-card:nth-child(3) .stat-value").textContent = formatNumber(totalBeneficiaries)
      document.querySelector(".stat-card:nth-child(4) .stat-value").textContent = formatNumber(totalBudget) + " DA"
    }
  
    function showProjectDetails(projectId) {
      const project = projectsData.find((p) => p.id === projectId)
      if (!project) return
  
      const modal = document.getElementById("project-details-modal")
      const modalContent = modal.querySelector(".modal-content")
  
      modalContent.innerHTML = `
              <button class="close-modal">&times;</button>
              <h2><i class="fas fa-info-circle"></i> Détails du projet</h2>
              
              <div class="modal-body">
                  <div class="detail-section">
                      <h3><i class="fas fa-info-circle"></i> Informations de base</h3>
                      <div class="detail-grid">
                          <div class="detail-item">
                              <div class="detail-label">N° Projet:</div>
                              <div class="detail-value">${project.id}</div>
                          </div>
                          <div class="detail-item">
                              <div class="detail-label">Intitulé:</div>
                              <div class="detail-value">${project.title}</div>
                          </div>
                          <div class="detail-item">
                              <div class="detail-label">Localité:</div>
                              <div class="detail-value">${project.location}</div>
                          </div>
                          <div class="detail-item">
                              <div class="detail-label">Type d'installation:</div>
                              <div class="detail-value">${project.type}</div>
                          </div>
                      </div>
                  </div>
                  
                  <div class="detail-section">
                      <h3><i class="fas fa-money-bill-wave"></i> Financement et bénéficiaires</h3>
                      <div class="detail-grid">
                          <div class="detail-item">
                              <div class="detail-label">Budget:</div>
                              <div class="detail-value">${formatNumber(project.budget)} DA</div>
                          </div>
                          <div class="detail-item">
                              <div class="detail-label">Bénéficiaires:</div>
                              <div class="detail-value">${project.beneficiaries} ménages</div>
                          </div>
                      </div>
                  </div>
                  
                  <div class="detail-section">
                      <h3><i class="fas fa-tasks"></i> Exécution</h3>
                      <div class="detail-grid">
                          <div class="detail-item">
                              <div class="detail-label">Avancement:</div>
                              <div class="detail-value">
                                  <div class="progress-container" style="margin-top: 0.5rem;">
                                      <div class="progress-bar" style="width: ${project.progress}%"></div>
                                  </div>
                                  <small>${project.progress}% complété</small>
                              </div>
                          </div>
                          <div class="detail-item">
                              <div class="detail-label">Statut:</div>
                              <div class="detail-value">
                                  <span class="status-badge status-${project.status}">
                                      ${getStatusText(project.status)}
                                  </span>
                              </div>
                          </div>
                          <div class="detail-item">
                              <div class="detail-label">Date de fin prévue:</div>
                              <div class="detail-value">${formatDate(project.endDate)}</div>
                          </div>
                      </div>
                  </div>
                  
                  <div class="detail-section">
                      <h3><i class="fas fa-map-marked-alt"></i> Localisation</h3>
                      <div id="mini-map" style="height: 200px; background-color: #f0f0f0; border-radius: 8px; margin-top: 1rem;">
                          <p style="text-align: center; padding-top: 90px;">Carte de localisation</p>
                      </div>
                  </div>
              </div>
          `
  
      modal.classList.remove("hidden")
  
      // Initialiser la mini-carte
      if (project.coordinates && window.google) {
        setTimeout(() => {
          initMiniMap(project.coordinates)
        }, 300)
      }
  
      // Ajouter l'événement de fermeture
      modal.querySelector(".close-modal").addEventListener("click", () => {
        modal.classList.add("hidden")
      })
    }
  
    function initMiniMap(coords) {
      if (!window.google) return;
  
      const miniMap = new google.maps.Map(document.getElementById("mini-map"), {
          zoom: 14,
          center: coords,
          disableDefaultUI: true,
      });
  
      new google.maps.Marker({
          position: coords,
          map: miniMap,
          animation: google.maps.Animation.DROP,
      });
  }
  
    function showAllProjectsOnMap() {
      const modal = document.getElementById("map-modal");
      modal.classList.remove("hidden");
  
      // Si la carte n'est pas encore initialisée
      if (!map && window.google) {
          initMap();
      } else if (window.google) {
          // Si la carte est déjà initialisée, juste charger les marqueurs
          loadProjectMarkers();
      } else {
          // Si Google Maps n'est pas chargé, essayer de le charger
          loadGoogleMaps();
      }
  }
  
  function showProjectOnMap(projectId) {
      const project = projectsData.find((p) => p.id === projectId);
      if (!project || !project.coordinates) return;
  
      const modal = document.getElementById("map-modal");
      modal.classList.remove("hidden");
  
      // Si la carte n'est pas encore initialisée
      if (!map && window.google) {
          initMap().then(() => {
              focusOnProject(project);
          });
      } else if (window.google) {
          // Si la carte est déjà initialisée
          clearMarkers();
          const marker = addMarker(project);
          focusOnProject(project);
      } else {
          // Si Google Maps n'est pas chargé
          loadGoogleMaps();
      }
  }
  
  function focusOnProject(project) {
      if (!window.google || !map) return;
      
      map.setCenter(new google.maps.LatLng(project.coordinates.lat, project.coordinates.lng));
      map.setZoom(14);
      
      // Ouvrir automatiquement l'info-bulle
      const marker = markers.find(m => 
          m.getPosition().lat() === project.coordinates.lat && 
          m.getPosition().lng() === project.coordinates.lng
      );
      if (marker) {
          new google.maps.InfoWindow({
              content: `
                  <div style="padding: 10px;">
                      <h3 style="margin: 0 0 5px 0; color: #2d4f4f;">${project.title}</h3>
                      <p style="margin: 0 0 5px 0;"><strong>Localité:</strong> ${project.location}</p>
                      <p style="margin: 0 0 5px 0;"><strong>Type:</strong> ${project.type}</p>
                      <p style="margin: 0 0 5px 0;"><strong>Statut:</strong> ${getStatusText(project.status)}</p>
                  </div>
              `
          }).open(map, marker);
      }
  }
  
    function addMarker(project) {
      if (!window.google || !map) return
  
      const marker = new google.maps.Marker({
        position: project.coordinates,
        map: map,
        title: project.title,
        animation: google.maps.Animation.DROP,
      })
  
      // Créer une info-bulle
      const infoWindow = new google.maps.InfoWindow({
        content: `
                  <div style="padding: 10px;">
                      <h3 style="margin: 0 0 5px 0; color: #2d4f4f;">${project.title}</h3>
                      <p style="margin: 0 0 5px 0;"><strong>Localité:</strong> ${project.location}</p>
                      <p style="margin: 0 0 5px 0;"><strong>Type:</strong> ${project.type}</p>
                      <p style="margin: 0 0 5px 0;"><strong>Statut:</strong> ${getStatusText(project.status)}</p>
                  </div>
              `,
      })
  
      // Ajouter un événement click au marqueur
      marker.addListener("click", () => {
        infoWindow.open(map, marker)
      })
  
      markers.push(marker)
    }
  
    function clearMarkers() {
      markers.forEach((marker) => {
        marker.setMap(null)
      })
      markers = []
    }
  
    function initMiniMap(coords) {
      if (!window.google) return
  
      const miniMap = new google.maps.Map(document.getElementById("mini-map"), {
        zoom: 14,
        center: coords,
        disableDefaultUI: true,
      })
  
      new google.maps.Marker({
        position: coords,
        map: miniMap,
        animation: google.maps.Animation.DROP,
      })
    }
  
    function openNewProjectModal() {
      const modal = document.getElementById("new-project-modal")
      modal.classList.remove("hidden")
      generateProjectCode()
    }
  
    function generateProjectCode() {
      const now = new Date()
      const code = `ELEC-${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, "0")}-${Math.floor(Math.random() * 900) + 100}`
      document.getElementById("project-code").value = code
    }
  
    function saveProject() {
      const project = {
        id: document.getElementById("project-code").value,
        title: document.getElementById("project-title").value,
        location: document.getElementById("project-location").value,
        type: document.getElementById("project-type").value,
        beneficiaries: Number.parseInt(document.getElementById("project-beneficiaries").value) || 0,
        budget: Number.parseInt(document.getElementById("project-budget").value) || 0,
        startDate: document.getElementById("project-start").value,
        endDate: document.getElementById("project-end").value,
        status: "planned",
        progress: 0,
        coordinates: { lat: 36.4621, lng: 7.4261 }, // Coordonnées par défaut
      }
  
      // Ajouter le projet à notre "base de données"
      projectsData.push(project)
  
      // Fermer le modal et actualiser l'affichage
      document.getElementById("new-project-modal").classList.add("hidden")
  
      // Recharger les projets et mettre à jour les statistiques
      loadProjects()
      updateStatsCards()
  
      // Afficher une notification
      showNotification(`Projet "${project.title}" enregistré avec succès !`)
  
      // Réinitialiser le formulaire
      document.getElementById("project-form").reset()
    }
  
    function exportProjects() {
      // Filtrer les données selon les filtres actuels
      const subdivision = document.getElementById("subdivision").value.toLowerCase()
      const type = document.getElementById("type").value.toLowerCase()
      const searchTerm = document.querySelector(".search-box input").value.toLowerCase()
  
      const filteredData = projectsData.filter((project) => {
        const matchesSubdivision = subdivision === "" || project.location.toLowerCase().includes(subdivision)
        const matchesType = type === "" || project.type.toLowerCase().includes(type)
        const matchesSearch =
          searchTerm === "" ||
          project.title.toLowerCase().includes(searchTerm) ||
          project.id.toLowerCase().includes(searchTerm)
  
        return matchesSubdivision && matchesType && matchesSearch
      })
  
      // Créer un tableau CSV
      let csvContent = "data:text/csv;charset=utf-8,"
      csvContent += "N° Projet,Intitulé,Localité,Type,Budget (DA),Avancement,Bénéficiaires,Date fin,Statut\n"
  
      filteredData.forEach((project) => {
        csvContent +=
          `${project.id},` +
          `"${project.title}",` +
          `${project.location},` +
          `${project.type},` +
          `${project.budget},` +
          `${project.progress}%,` +
          `${project.beneficiaries},` +
          `${formatDate(project.endDate)},` +
          `${getStatusText(project.status)}\n`
      })
  
      // Créer un lien de téléchargement
      const encodedUri = encodeURI(csvContent)
      const link = document.createElement("a")
      link.setAttribute("href", encodedUri)
      link.setAttribute("download", `projets_electrification_${new Date().toISOString().split("T")[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
  
      // Afficher une notification
      showNotification("Données exportées avec succès")
    }
  
    function showNotification(message) {
      // Créer une notification
      const notification = document.createElement("div")
      notification.className = "notification"
      notification.innerHTML = `
              <div class="notification-content">
                  <i class="fas fa-check-circle"></i>
                  <span>${message}</span>
              </div>
          `
      document.body.appendChild(notification)
  
      // Afficher et masquer la notification
      setTimeout(() => {
        notification.classList.add("show")
  
        setTimeout(() => {
          notification.classList.remove("show")
          setTimeout(() => {
            document.body.removeChild(notification)
          }, 500)
        }, 3000)
      }, 100)
    }
    // Coordonnées des différentes daïras de Guelma
const locations = {
  "Guelma": { lat: 36.4621, lng: 7.4261 },
  "Bouchegouf": { lat: 36.4667, lng: 7.7333 },
  "Oued Zenati": { lat: 36.4116, lng: 7.5682 },
  "Héliopolis": { lat: 36.5036, lng: 7.4428 },
  "Aïn Makhlouf": { lat: 36.2539, lng: 7.9436 },
  "Oued Cheham": { lat: 36.3833, lng: 7.8333 }
};

// Fonction pour ajouter un marqueur d'investissement
function addInvestmentMarker(investment) {
  if (!window.google || !map) return;

  const location = locations[investment.location] || locations["Guelma"];
  const marker = new google.maps.Marker({
      position: location,
      map: map,
      title: investment.title,
      animation: google.maps.Animation.DROP,
      icon: {
          url: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
          scaledSize: new google.maps.Size(32, 32)
      }
  });

  // Info-bulle personnalisée
  const infoWindow = new google.maps.InfoWindow({
      content: `
          <div style="padding: 10px; min-width: 200px;">
              <h3 style="margin: 0 0 5px 0; color: #2d4f4f;">${investment.title}</h3>
              <p style="margin: 0 0 5px 0;"><strong>Localité:</strong> ${investment.location}</p>
              <p style="margin: 0 0 5px 0;"><strong>Budget:</strong> ${formatNumber(investment.budget)} DA</p>
              <p style="margin: 0 0 5px 0;"><strong>Statut:</strong> ${getStatusText(investment.status)}</p>
          </div>
      `
  });

  marker.addListener("click", () => {
      infoWindow.open(map, marker);
  });

  markers.push(marker);
  return marker;
}

// Fonction pour afficher tous les investissements sur la carte
function showAllInvestmentsOnMap() {
  const modal = document.getElementById("map-modal");
  modal.classList.remove("hidden");

  if (!map && window.google) {
      initMap();
  } else if (window.google) {
      clearMarkers();
      projectsData.forEach(investment => {
          addInvestmentMarker(investment);
      });
      
      // Ajuster la vue pour voir tous les marqueurs
      if (markers.length > 0) {
          const bounds = new google.maps.LatLngBounds();
          markers.forEach(marker => {
              bounds.extend(marker.getPosition());
          });
          map.fitBounds(bounds);
      }
  } else {
      loadGoogleMaps();
  }
}

// Fonction pour afficher un investissement spécifique
function showInvestmentOnMap(investmentId) {
  const investment = projectsData.find(p => p.id === investmentId);
  if (!investment) return;

  const modal = document.getElementById("map-modal");
  modal.classList.remove("hidden");

  if (!map && window.google) {
      initMap().then(() => {
          focusOnInvestment(investment);
      });
  } else if (window.google) {
      clearMarkers();
      addInvestmentMarker(investment);
      focusOnInvestment(investment);
  } else {
      loadGoogleMaps();
  }
}

function focusOnInvestment(investment) {
  if (!window.google || !map) return;
  
  const location = locations[investment.location] || locations["Guelma"];
  map.setCenter(new google.maps.LatLng(location.lat, location.lng));
  map.setZoom(14);
}

// Définir le callback pour le chargement des marqueurs
window.loadInvestmentMarkersCallback = function() {
  clearMarkers();
  projectsData.forEach(investment => {
      addInvestmentMarker(investment);
  });
  
  if (markers.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      markers.forEach(marker => {
          bounds.extend(marker.getPosition());
      });
      map.fitBounds(bounds);
  }
};
  
    // Fonctions utilitaires
    function formatNumber(num) {
      return new Intl.NumberFormat("fr-FR").format(num)
    }
  
    function formatDate(dateString) {
      if (!dateString) return "Non spécifiée"
      const date = new Date(dateString)
      return date.toLocaleDateString("fr-FR")
    }
  
    function getStatusText(status) {
      const statusTexts = {
        planned: "Planifié",
        "in-progress": "En cours",
        completed: "Terminé",
        delayed: "Retardé",
      }
      return statusTexts[status] || status
    }
  })
  