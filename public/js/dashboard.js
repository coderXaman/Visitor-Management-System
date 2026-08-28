// TSSEZ Dashboard Controller

const DashboardModule = {
    init: function() {
        this.checkAuth();
        this.updateUserSessionUI();
        this.updateDashboardMetrics();
        this.loadRecentActivity();
        this.setupNavigation();
        this.setupDatePill();
        this.setupSidebarToggle();
    },

    checkAuth: function() {
        const path = window.location.pathname.toLowerCase();
        const isLoginPage = path.endsWith('index.html') || path === '/' || path === '';
        const user = localStorage.getItem('tssez_current_user');

        if (!user && !isLoginPage) {
            window.location.href = 'index.html';
        }
    },

    getUserSession: function() {
        const stored = localStorage.getItem('tssez_current_user');
        if (stored) {
            try { return JSON.parse(stored); } catch (e) {}
        }
        return null;
    },

    setupDatePill: function() {
        const currentDateEl = document.getElementById('currentDate') || document.getElementById('header-date-pill');
        if (currentDateEl) {
            const today = new Date();
            const options = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
            currentDateEl.textContent = today.toLocaleDateString('en-US', options);
        }
    },

    setupSidebarToggle: function() {
        const toggleBtn = document.getElementById('menuToggle');
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebarOverlay');

        if (toggleBtn && sidebar) {
            toggleBtn.addEventListener('click', () => {
                sidebar.classList.toggle('open');
                if (overlay) overlay.classList.toggle('active');
            });
        }

        if (overlay && sidebar) {
            overlay.addEventListener('click', () => {
                sidebar.classList.remove('open');
                overlay.classList.remove('active');
            });
        }
    },

    updateUserSessionUI: function() {
        const user = this.getUserSession() || {
            name: 'Guest User',
            role: 'VISITOR',
            avatar: 'G',
            username: 'guest'
        };
        
        // Header Profile Elements
        const nameEls = document.querySelectorAll('.user-name, #userName');
        const roleEls = document.querySelectorAll('.user-role-subtitle, #userRole');
        const avatarEls = document.querySelectorAll('.avatar-circle, #userAvatar');

        nameEls.forEach(el => el.textContent = user.name);
        roleEls.forEach(el => el.textContent = user.role);
        avatarEls.forEach(el => el.textContent = user.avatar);

        // Dashboard Banner Greeting
        const greetingHeader = document.querySelector('.page-title-banner h1, #welcomeGreeting');
        if (greetingHeader) {
            greetingHeader.textContent = `Good Afternoon, ${user.name}`;
        }
    },

    updateDashboardMetrics: function() {
        const records = (typeof VisitorModule !== 'undefined') ? VisitorModule.getStorageRecords() : [];
        
        const totalCount = records.length;
        const todayCount = records.length; // all registered for current session date
        const insideCount = records.filter(r => r.status === 'Inside').length;
        const exitedCount = records.filter(r => r.status === 'Exited').length;

        // Support both old and new ID sets
        ['stat-total-visitors', 'statTotal'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = totalCount;
        });

        ['stat-today-visitors', 'statToday'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = todayCount;
        });

        ['stat-inside-visitors', 'statInside'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = insideCount;
        });

        ['stat-exited-visitors', 'statExited'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = exitedCount;
        });
    },

    loadRecentActivity: function() {
        const tbody = document.getElementById('dashboard-recent-tbody') || document.querySelector('#recentVisitorsTable tbody');
        if (!tbody) return;

        const records = (typeof VisitorModule !== 'undefined') ? VisitorModule.getStorageRecords().slice(0, 5) : [];
        tbody.innerHTML = '';

        if (records.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center table-empty" style="padding: 24px; color: #94a3b8; text-align: center;">No recent activity</td></tr>';
            return;
        }

        records.forEach(r => {
            const tr = document.createElement('tr');
            const statusBadge = r.status === 'Inside'
                ? `<span class="badge-status badge-inside">INSIDE</span>`
                : `<span class="badge-status badge-exited">EXITED</span>`;

            tr.innerHTML = `
                <td class="visitor-id-text">${r.visitor_id}</td>
                <td>
                    <div style="font-weight: 700; color: #00254d;">${r.visitor_name}</div>
                    <div class="sub-info-text">${r.mobile}</div>
                </td>
                <td>${r.company}</td>
                <td>${r.person_to_meet}</td>
                <td>${r.department || ''}</td>
                <td>${r.check_in ? r.check_in.split(' ').slice(1).join(' ') : 'N/A'}</td>
                <td>${statusBadge}</td>
            `;
            tbody.appendChild(tr);
        });
    },

    setupNavigation: function() {
        const logoutBtns = document.querySelectorAll('.sidebar-logout-action, #logoutBtn');
        logoutBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                showCustomConfirm({
                    title: 'System Logout',
                    message: 'Are you sure you want to log out of TSSEZ Security Portal?',
                    icon: 'fas fa-right-from-bracket',
                    confirmText: 'Yes, System Logout',
                    confirmClass: 'btn-danger',
                    onConfirm: () => {
                        localStorage.removeItem('tssez_current_user');
                        sessionStorage.clear();
                        window.location.href = 'index.html';
                    }
                });
            });
        });
    }
};

// Global Custom UI Modal Component
function showCustomConfirm({ title, message, icon, confirmText, confirmClass, onConfirm }) {
    let modal = document.getElementById('customUIConfirmModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'customUIConfirmModal';
        modal.className = 'modal-overlay';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="pass-card-container" style="max-width: 440px; border-radius: 20px; border: none; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.4); overflow: hidden; animation: modalPop 0.25s ease-out;">
            <div style="background: linear-gradient(135deg, #001a38 0%, #00254d 50%, #004b93 100%); padding: 24px 20px; color: #ffffff; text-align: center;">
                <div style="width: 56px; height: 56px; background: rgba(255, 255, 255, 0.12); border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 16px; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px; font-size: 26px; color: #ffffff;">
                    <i class="${icon || 'fas fa-question-circle'}"></i>
                </div>
                <h3 style="margin: 0; font-size: 19px; font-weight: 800; color: #ffffff; letter-spacing: 0.02em;">${title || 'Confirmation Required'}</h3>
                <p style="margin: 4px 0 0; font-size: 11px; color: #93c5fd; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700;">TSSEZ SECURITY PORTAL</p>
            </div>
            <div style="padding: 24px 20px; text-align: center; color: #334155; font-size: 14px; line-height: 1.6;">
                ${message}
            </div>
            <div style="padding: 16px 20px; background: #f8fafc; border-top: 1px solid #e2e8f0; display: flex; justify-content: flex-end; gap: 12px;">
                <button type="button" class="btn btn-secondary" id="customConfirmCancelBtn" style="padding: 10px 18px; border-radius: 10px; font-weight: 600; font-size: 13px;">Cancel</button>
                <button type="button" class="btn ${confirmClass || 'btn-navy'}" id="customConfirmOkBtn" style="padding: 10px 20px; border-radius: 10px; font-weight: 700; font-size: 13px; background: #004b93; color: #fff; border: none; cursor: pointer;">${confirmText || 'Confirm'}</button>
            </div>
        </div>
    `;

    modal.classList.add('active');

    document.getElementById('customConfirmCancelBtn').onclick = () => {
        modal.classList.remove('active');
    };

    document.getElementById('customConfirmOkBtn').onclick = () => {
        modal.classList.remove('active');
        if (onConfirm) onConfirm();
    };
}

function showCustomAlert({ title, message, icon, buttonText }) {
    let modal = document.getElementById('customUIAlertModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'customUIAlertModal';
        modal.className = 'modal-overlay';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="pass-card-container" style="max-width: 420px; border-radius: 20px; border: none; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.4); overflow: hidden; animation: modalPop 0.25s ease-out;">
            <div style="background: linear-gradient(135deg, #001a38 0%, #00254d 50%, #004b93 100%); padding: 24px 20px; color: #ffffff; text-align: center;">
                <div style="width: 56px; height: 56px; background: rgba(255, 255, 255, 0.12); border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 16px; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px; font-size: 26px; color: #ffffff;">
                    <i class="${icon || 'fas fa-info-circle'}"></i>
                </div>
                <h3 style="margin: 0; font-size: 19px; font-weight: 800; color: #ffffff; letter-spacing: 0.02em;">${title || 'Notification'}</h3>
                <p style="margin: 4px 0 0; font-size: 11px; color: #93c5fd; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700;">TSSEZ SECURITY PORTAL</p>
            </div>
            <div style="padding: 24px 20px; text-align: center; color: #334155; font-size: 14px; line-height: 1.6;">
                ${message}
            </div>
            <div style="padding: 16px 20px; background: #f8fafc; border-top: 1px solid #e2e8f0; display: flex; justify-content: center;">
                <button type="button" class="btn btn-navy" id="customAlertOkBtn" style="padding: 10px 24px; border-radius: 10px; font-weight: 700; font-size: 13px; background: #004b93; color: #fff; border: none; cursor: pointer;">${buttonText || 'OK'}</button>
            </div>
        </div>
    `;

    modal.classList.add('active');

    document.getElementById('customAlertOkBtn').onclick = () => {
        modal.classList.remove('active');
    };
}

document.addEventListener('DOMContentLoaded', function() {
    DashboardModule.init();
});
