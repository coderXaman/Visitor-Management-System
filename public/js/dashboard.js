// Dashboard Module
const Dashboard = {
    init: function() {
        this.setupEventListeners();
        this.loadDashboardData();
        this.checkSession();
        this.setupResponsiveMenu();
    },

    setupEventListeners: function() {
        // Sidebar menu items
        document.querySelectorAll('.sidebar-menu-item').forEach(item => {
            item.addEventListener('click', this.handleMenuClick.bind(this));
        });

        // User menu toggle
        const userMenuToggle = document.querySelector('.user-menu-toggle');
        if (userMenuToggle) {
            userMenuToggle.addEventListener('click', this.toggleUserMenu.bind(this));
        }

        // Logout button
        const logoutBtn = document.querySelector('.sidebar-logout');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', this.logout.bind(this));
        }

        // Mobile menu toggle
        const mobileToggle = document.querySelector('.mobile-menu-toggle');
        if (mobileToggle) {
            mobileToggle.addEventListener('click', this.toggleMobileMenu.bind(this));
        }

        // Close sidebar on content click (mobile)
        document.querySelector('.main-content').addEventListener('click', () => {
            const sidebar = document.querySelector('.sidebar');
            if (sidebar && window.innerWidth <= 768) {
                sidebar.classList.remove('show');
            }
        });
    },

    setupResponsiveMenu: function() {
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) {
                const sidebar = document.querySelector('.sidebar');
                if (sidebar) {
                    sidebar.classList.remove('show');
                }
            }
        });
    },

    handleMenuClick: function(e) {
        const item = e.currentTarget;
        const href = item.getAttribute('data-page');

        // Update active state
        document.querySelectorAll('.sidebar-menu-item').forEach(el => {
            el.classList.remove('active');
        });
        item.classList.add('active');

        // Load page
        if (href && href !== '#') {
            this.loadPage(href);
            
            // Close mobile menu
            if (window.innerWidth <= 768) {
                const sidebar = document.querySelector('.sidebar');
                if (sidebar) {
                    sidebar.classList.remove('show');
                }
            }
        }
    },

    toggleUserMenu: function() {
        const dropdown = document.querySelector('.user-menu-dropdown');
        if (dropdown) {
            dropdown.classList.toggle('show');
        }
    },

    toggleMobileMenu: function() {
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) {
            sidebar.classList.toggle('show');
        }
    },

    loadDashboardData: function() {
        fetch('php/get_dashboard_stats.php')
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    this.updateStats(data.stats);
                    this.loadRecentActivity(data.recent);
                }
            })
            .catch(err => console.error('Error loading dashboard:', err));
    },

    updateStats: function(stats) {
        // Update stat cards
        const statElements = {
            'total-visitors': stats.total_visitors || 0,
            'today-visitors': stats.today_visitors || 0,
            'inside-visitors': stats.inside_visitors || 0,
            'exited-visitors': stats.exited_visitors || 0
        };

        for (const [id, value] of Object.entries(statElements)) {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        }
    },

    loadRecentActivity: function(activities) {
        const tbody = document.querySelector('.recent-activity tbody');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (activities.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No recent activity</td></tr>';
            return;
        }

        activities.forEach(activity => {
            const row = document.createElement('tr');
            const statusClass = activity.status === 'Inside' ? 'badge-info' : 'badge-success';
            const statusText = activity.status === 'Inside' ? 'Inside' : 'Exited';

            row.innerHTML = `
                <td>${activity.visitor_id}</td>
                <td>${activity.visitor_name}</td>
                <td>${activity.mobile}</td>
                <td>${activity.purpose}</td>
                <td><span class="badge ${statusClass}">${statusText}</span></td>
                <td>
                    <div class="btn-group gap-10">
                        <a href="javascript:void(0)" class="btn btn-primary btn-small" onclick="editVisitor(${activity.id})">Edit</a>
                        <a href="javascript:void(0)" class="btn btn-danger btn-small" onclick="deleteVisitor(${activity.id})">Delete</a>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
    },

    loadPage: function(page) {
        const pageContent = document.querySelector('.page-content');
        const pageHeader = document.querySelector('.top-bar-title');
        
        if (!pageContent) return;

        // Map page names to files and titles
        const pages = {
            'dashboard': { file: 'php/get_dashboard_stats.php', title: 'Dashboard' },
            'register': { file: 'register-visitor.html', title: 'Register Visitor' },
            'visitors': { file: 'visitor-list.html', title: 'Visitor List' },
            'reports': { file: 'reports.html', title: 'Reports' }
        };

        const pageInfo = pages[page];
        if (!pageInfo) return;

        if (pageHeader) {
            pageHeader.textContent = pageInfo.title;
        }

        // For now, we'll create placeholder functionality
        console.log('Loading page: ' + page);
    },

    logout: function() {
        if (confirm('Are you sure you want to logout?')) {
            fetch('php/logout.php')
                .then(() => {
                    window.location.href = 'index.html';
                })
                .catch(err => console.error('Logout error:', err));
        }
    },

    checkSession: function() {
        fetch('php/check_session.php')
            .then(response => response.json())
            .then(data => {
                if (!data.logged_in) {
                    window.location.href = 'index.html';
                } else {
                    // Update user info
                    const userNameElement = document.querySelector('.user-details-name');
                    const userRoleElement = document.querySelector('.user-details-role');
                    const avatarElement = document.querySelector('.user-avatar');

                    if (userNameElement) userNameElement.textContent = data.user_name || 'User';
                    if (userRoleElement) userRoleElement.textContent = data.user_role || 'Role';
                    if (avatarElement) avatarElement.textContent = (data.user_name || 'U').charAt(0).toUpperCase();
                }
            })
            .catch(err => console.error('Session check error:', err));
    }
};

// Global Helper Functions
function editVisitor(id) {
    window.location.href = `register-visitor.html?edit=${id}`;
}

function deleteVisitor(id) {
    if (confirm('Are you sure you want to delete this visitor record?')) {
        fetch('php/delete.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `id=${id}`
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Visitor record deleted successfully');
                location.reload();
            } else {
                alert('Error deleting record: ' + (data.message || 'Unknown error'));
            }
        })
        .catch(err => alert('Error: ' + err.message));
    }
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    Dashboard.init();
});
