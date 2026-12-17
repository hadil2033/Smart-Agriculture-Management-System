document.addEventListener("DOMContentLoaded", () => {
    console.log("parametres.js chargé");

    let editingUserId = null;
    let appSettings = {
        language: "fr",
        theme: "light",
        offlineMode: false,
        region: "24",
        currency: "DZD",
        twoFactor: false,
        sessionExpiry: "1800",
        autoBackup: true,
        backupFrequency: "daily"
    };

    loadSettings();
    checkAuth();

    // Gestion du menu latéral
    const menuItems = document.querySelectorAll(".settings-menu li");
    const sections = document.querySelectorAll(".settings-section");
    menuItems.forEach(item => {
        item.addEventListener("click", () => {
            menuItems.forEach(i => i.classList.remove("active"));
            sections.forEach(s => s.classList.remove("active"));
            item.classList.add("active");
            document.getElementById(item.dataset.target).classList.add("active");
        });
    });

    // Sauvegarde des paramètres
    document.getElementById("save-settings")?.addEventListener("click", () => {
        const data = {
            language: document.getElementById("app-language").value,
            region: document.getElementById("region").value,
            theme: document.getElementById("app-theme").value,
            currency: document.getElementById("currency").value,
            offline_mode: document.getElementById("offline-mode").checked,
            auth_email: localStorage.getItem('email'),
            auth_password: localStorage.getItem('password')
        };
        fetch("../api/settings.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                appSettings = { ...appSettings, ...data.data };
                localStorage.setItem("dsaAppSettings", JSON.stringify(appSettings));
                showToast("Paramètres sauvegardés", "success");
                applyTheme(data.data.theme);
                applyLanguage(data.data.language);
            } else {
                showToast(data.message || "Erreur inconnue", "error");
            }
        })
        .catch(error => {
            console.error("Erreur fetch settings:", error);
            showToast(`Erreur: ${error.message}`, "error");
        });
    });

    // Réinitialisation des paramètres
    document.getElementById("reset-settings")?.addEventListener("click", () => {
        if (confirm("Voulez-vous réinitialiser les paramètres ?")) {
            appSettings = {
                language: "fr",
                theme: "light",
                offlineMode: false,
                region: "24",
                currency: "DZD",
                twoFactor: false,
                sessionExpiry: "1800",
                autoBackup: true,
                backupFrequency: "daily"
            };
            localStorage.setItem("dsaAppSettings", JSON.stringify(appSettings));
            document.getElementById("app-language").value = "fr";
            document.getElementById("app-theme").value = "light";
            document.getElementById("offline-mode").checked = false;
            document.getElementById("region").value = "24";
            document.getElementById("currency").value = "DZD";
            applyTheme("light");
            applyLanguage("fr");
            showToast("Paramètres réinitialisés", "success");
            updateToggleStatus();
        }
    });

    // Gestion de l'ajout/modification d'utilisateur
    document.getElementById("add-user-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const data = {
            username: document.getElementById("user-name").value.trim(),
            email: document.getElementById("user-email").value.trim(),
            role: document.getElementById("user-role").value,
            password: document.getElementById("user-password").value,
            status: 'active',
            auth_email: localStorage.getItem('email'),
            auth_password: localStorage.getItem('password')
        };
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            showToast("Adresse email invalide", "error");
            return;
        }
        if (!data.username || !data.email || !data.role || !data.password) {
            showToast("Tous les champs sont requis", "error");
            return;
        }
        const method = editingUserId ? "PUT" : "POST";
        if (editingUserId) data.id = editingUserId;

        fetch("../api/users.php", {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showToast(editingUserId ? "Utilisateur mis à jour" : "Utilisateur ajouté", "success");
                document.getElementById("add-user-form").reset();
                resetUserForm();
                fetchUsers();
            } else {
                showToast(data.message || "Erreur inconnue", "error");
            }
        })
        .catch(error => {
            console.error("Erreur fetch users:", error);
            showToast(`Erreur: ${error.message}`, "error");
        });
    });

    // Annulation de l'édition
    document.getElementById("cancel-edit-btn")?.addEventListener("click", () => {
        resetUserForm();
        showToast("Modification annulée", "success");
    });

    // Mise à jour du mot de passe
    document.getElementById("update-password")?.addEventListener("click", () => {
        const data = {
            current_password: document.getElementById("current-password").value,
            new_password: document.getElementById("new-password").value,
            confirm_password: document.getElementById("confirm-password").value,
            two_factor: document.getElementById("two-factor").checked,
            session_expiry: document.getElementById("session-expiry").value,
            auth_email: localStorage.getItem('email'),
            auth_password: localStorage.getItem('password')
        };
        if (!data.current_password || !data.new_password || !data.confirm_password) {
            showToast("Tous les champs de mot de passe sont requis", "error");
            return;
        }
        if (data.new_password !== data.confirm_password) {
            showToast("Les mots de passe ne correspondent pas", "error");
            return;
        }
        fetch("../api/security.php", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showToast("Sécurité mise à jour", "success");
                document.getElementById("current-password").value = "";
                document.getElementById("new-password").value = "";
                document.getElementById("confirm-password").value = "";
            } else {
                showToast(data.message || "Erreur inconnue", "error");
            }
        })
        .catch(error => {
            console.error("Erreur fetch security:", error);
            showToast(`Erreur: ${error.message}`, "error");
        });
    });

    // Création de sauvegarde
    document.getElementById("create-backup")?.addEventListener("click", () => {
        const data = {
            auth_email: localStorage.getItem('email'),
            auth_password: localStorage.getItem('password')
        };
        fetch("../api/backup.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showToast("Sauvegarde créée", "success");
            } else {
                showToast(data.message || "Erreur inconnue", "error");
            }
        })
        .catch(error => {
            console.error("Erreur fetch backup:", error);
            showToast(`Erreur: ${error.message}`, "error");
        });
    });

    // Restauration de sauvegarde
    document.getElementById("restore-backup")?.addEventListener("click", () => {
        const fileInput = document.getElementById("backup-file");
        if (!fileInput.files.length) {
            showToast("Veuillez sélectionner un fichier de sauvegarde", "error");
            return;
        }
        const formData = new FormData();
        formData.append("backup_file", fileInput.files[0]);
        formData.append("auth_email", localStorage.getItem('email'));
        formData.append("auth_password", localStorage.getItem('password'));
        fetch("../api/backup.php", {
            method: "RESTORE",
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showToast("Données restaurées", "success");
                fileInput.value = "";
            } else {
                showToast(data.message || "Erreur inconnue", "error");
            }
        })
        .catch(error => {
            console.error("Erreur fetch restore:", error);
            showToast(`Erreur: ${error.message}`, "error");
        });
    });

    // Déconnexion
    document.getElementById("logout-btn")?.addEventListener("click", () => {
        fetch("../api/auth.php", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" }
        })
        .then(response => response.json())
        .then(data => {
            localStorage.removeItem('email');
            localStorage.removeItem('password');
            showToast("Déconnexion réussie", "success");
            showLoginModal();
        })
        .catch(error => {
            console.error("Erreur déconnexion:", error);
            localStorage.removeItem('email');
            localStorage.removeItem('password');
            showToast("Déconnexion réussie", "success");
            showLoginModal();
        });
    });

    // Vérification de l'authentification initiale
    function checkAuth() {
        const email = localStorage.getItem('email');
        const password = localStorage.getItem('password');
        if (!email || !password) {
            showLoginModal();
            return;
        }
        fetch("../api/auth.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                fetchUsers();
            } else {
                showLoginModal();
            }
        })
        .catch(error => {
            console.error("Erreur checkAuth:", error);
            showLoginModal();
        });
    }

    // Récupération des utilisateurs
    function fetchUsers() {
        const email = localStorage.getItem('email');
        const password = localStorage.getItem('password');
        fetch("../api/users.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ auth_email: email, auth_password: password })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const userList = document.getElementById("users-list");
                userList.innerHTML = "";
                data.data.users.forEach(user => {
                    const roleClass = {
                        admin: "role-admin",
                        manager: "role-manager",
                        technician: "role-technician",
                        viewer: "role-viewer"
                    }[user.role] || "role-viewer";
                    const row = document.createElement("tr");
                    row.innerHTML = `
                        <td>${user.username}</td>
                        <td>${user.email}</td>
                        <td><span class="role-badge ${roleClass}">${user.role}</span></td>
                        <td class="${user.status === 'active' ? 'status-active' : 'status-inactive'}">${user.status}</td>
                        <td>
                            <button class="action-btn edit-user" data-id="${user.id}" data-username="${user.username}" data-email="${user.email}" data-role="${user.role}" data-status="${user.status}">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="action-btn delete-user" data-id="${user.id}">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </td>
                    `;
                    userList.appendChild(row);
                });
                document.querySelectorAll(".edit-user").forEach(btn => {
                    btn.addEventListener("click", () => editUser(btn));
                });
                document.querySelectorAll(".delete-user").forEach(btn => {
                    btn.addEventListener("click", () => deleteUser(btn.dataset.id));
                });
            } else {
                showToast(data.message || "Erreur inconnue", "error");
            }
        })
        .catch(error => {
            console.error("Erreur fetchUsers:", error);
            showToast(`Erreur: ${error.message}`, "error");
        });
    }

    // Édition d'un utilisateur
    function editUser(btn) {
        editingUserId = btn.dataset.id;
        document.getElementById("user-form-title").textContent = "Modifier un utilisateur";
        document.getElementById("user-name").value = btn.dataset.username;
        document.getElementById("user-email").value = btn.dataset.email;
        document.getElementById("user-role").value = btn.dataset.role;
        document.getElementById("user-password").value = "";
        document.getElementById("user-password").removeAttribute("required");
        document.getElementById("password-label").textContent = "Nouveau mot de passe (facultatif)";
        document.getElementById("submit-user-btn").innerHTML = '<i class="fas fa-save"></i> Mettre à jour';
        document.getElementById("cancel-edit-btn").style.display = "flex";
        document.getElementById("add-user-form").scrollIntoView({ behavior: "smooth" });
    }

    // Réinitialisation du formulaire utilisateur
    function resetUserForm() {
        editingUserId = null;
        document.getElementById("add-user-form").reset();
        document.getElementById("user-form-title").textContent = "Ajouter un utilisateur";
        document.getElementById("user-password").setAttribute("required", "");
        document.getElementById("password-label").textContent = "Mot de passe";
        document.getElementById("submit-user-btn").innerHTML = '<i class="fas fa-user-plus"></i> Ajouter utilisateur';
        document.getElementById("cancel-edit-btn").style.display = "none";
    }

    // Suppression d'un utilisateur
    function deleteUser(userId) {
        if (!confirm("Voulez-vous supprimer cet utilisateur ?")) return;
        const email = localStorage.getItem('email');
        const password = localStorage.getItem('password');
        fetch("../api/users.php", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: userId, auth_email: email, auth_password: password })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showToast("Utilisateur supprimé", "success");
                fetchUsers();
                if (editingUserId === userId) resetUserForm();
            } else {
                showToast(data.message || "Erreur inconnue", "error");
            }
        })
        .catch(error => {
            console.error("Erreur deleteUser:", error);
            showToast(`Erreur: ${error.message}`, "error");
        });
    }

    // Application du thème
    function applyTheme(theme) {
        document.body.className = theme === "dark" ? "dark-theme" : "light-theme";
        document.getElementById("app-theme").value = theme;
    }

    // Application de la langue
    function applyLanguage(language) {
        document.getElementById("app-language").value = language;
        const translations = {
            fr: { addUser: "Ajouter un utilisateur", editUser: "Modifier un utilisateur", password: "Mot de passe", newPassword: "Nouveau mot de passe (facultatif)" },
            ar: { addUser: "إضافة مستخدم", editUser: "تعديل مستخدم", password: "كلمة المرور", newPassword: "كلمة المرور الجديدة (اختياري)" },
            en: { addUser: "Add User", editUser: "Edit User", password: "Password", newPassword: "New Password (optional)" }
        };
        document.getElementById("user-form-title").textContent = editingUserId ? translations[language].editUser : translations[language].addUser;
        document.getElementById("password-label").textContent = editingUserId ? translations[language].newPassword : translations[language].password;
        document.getElementById("submit-user-btn").innerHTML = editingUserId ? '<i class="fas fa-save"></i> Mettre à jour' : '<i class="fas fa-user-plus"></i> Ajouter utilisateur';
    }

    // Mise à jour de l'état des toggles
    function updateToggleStatus() {
        document.querySelectorAll(".toggle-container input[type='checkbox']").forEach(input => {
            const span = input.closest(".toggle-container").querySelector("span");
            span.textContent = input.checked ? "Activé" : "Désactivé";
        });
    }

    // Affichage de la modale de connexion (corrigée avec débogage avancé)
    function showLoginModal() {
        const modal = document.createElement("div");
        modal.style.position = "fixed";
        modal.style.top = "0";
        modal.style.left = "0";
        modal.style.width = "100%";
        modal.style.height = "100%";
        modal.style.background = "rgba(0,0,0,0.5)";
        modal.style.display = "flex";
        modal.style.justifyContent = "center";
        modal.style.alignItems = "center";
        modal.style.zIndex = "1000";
        modal.innerHTML = `
            <div style="background: var(--card-bg); padding: 20px; border-radius: 8px; width: 300px;">
                <h3>Connexion</h3>
                <form id="login-modal-form">
                    <div style="margin-bottom: 10px;">
                        <label for="modal-email">Email:</label>
                        <input type="email" id="modal-email" name="email" class="form-control" required>
                    </div>
                    <div style="margin-bottom: 10px;">
                        <label for="modal-password">Mot de passe:</label>
                        <input type="password" id="modal-password" name="password" class="form-control" required>
                    </div>
                    <div>
                        <button type="submit" class="btn btn-primary">Se connecter</button>
                        <button type="button" class="btn btn-outline" onclick="this.closest('.modal').remove()">Annuler</button>
                    </div>
                </form>
            </div>
        `;
        modal.classList.add("modal");
        document.body.appendChild(modal);
        console.log("Modale ajoutée au DOM :", modal);

        setTimeout(() => {
            const form = document.getElementById("login-modal-form");
            if (!form) {
                console.error("Formulaire de connexion non trouvé !");
                showToast("Erreur lors de l'affichage du formulaire", "error");
                return;
            }

            const emailInput = document.getElementById("modal-email");
            const passwordInput = document.getElementById("modal-password");
            if (!emailInput || !passwordInput) {
                console.error("Inputs email ou password non trouvés dans le DOM :", { emailInput, passwordInput });
                showToast("Erreur dans la structure de la modale", "error");
                return;
            }

            form.addEventListener("submit", (e) => {
                e.preventDefault();
                const emailValue = emailInput.value.trim();
                const passwordValue = passwordInput.value.trim();
                console.log("Données saisies avant envoi :", { email: emailValue, password: passwordValue });
                if (!emailValue || !passwordValue) {
                    showToast("Email et mot de passe requis", "error");
                    return;
                }
                const data = { email: emailValue, password: passwordValue };
                console.log("Données envoyées à auth.php :", data);
                fetch("/mon_projet1/api/auth.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data)
                })
                .then(response => {
                    console.log("Réponse HTTP :", response.status, response.statusText);
                    return response.json();
                })
                .then(data => {
                    console.log("Réponse JSON de auth.php :", data);
                    if (data.success) {
                        localStorage.setItem('email', data.data.email);
                        localStorage.setItem('password', data.data.password);
                        showToast("Connexion réussie", "success");
                        modal.remove();
                        fetchUsers();
                    } else {
                        showToast(data.message || "Identifiants incorrects", "error");
                    }
                })
                .catch(error => {
                    console.error("Erreur connexion:", error);
                    showToast(`Erreur: ${error.message}`, "error");
                });
            });
        }, 100);
    }

    // Affichage des notifications
    function showToast(message, type) {
        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    // Mise à jour des toggles
    updateToggleStatus();
    document.querySelectorAll('.switch input[type="checkbox"]').forEach(toggle => {
        toggle.addEventListener("change", updateToggleStatus);
    });

    // Chargement des paramètres sauvegardés
    function loadSettings() {
        const savedSettings = localStorage.getItem("dsaAppSettings");
        if (savedSettings) {
            appSettings = JSON.parse(savedSettings);
            document.getElementById("app-language").value = appSettings.language;
            document.getElementById("app-theme").value = appSettings.theme;
            document.getElementById("offline-mode").checked = appSettings.offlineMode;
            document.getElementById("region").value = appSettings.region;
            document.getElementById("currency").value = appSettings.currency;
            document.getElementById("two-factor").checked = appSettings.twoFactor;
            document.getElementById("session-expiry").value = appSettings.sessionExpiry;
            document.getElementById("auto-backup").checked = appSettings.autoBackup;
            document.getElementById("backup-frequency").value = appSettings.backupFrequency;
            applyTheme(appSettings.theme);
            applyLanguage(appSettings.language);
            updateToggleStatus();
        }
    }
});