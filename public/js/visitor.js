// Visitor Management Module
const VisitorModule = {
    currentPage: 1,
    itemsPerPage: 10,

    init: function() {
        this.setupEventListeners();
        this.checkSession();
    },

    setupEventListeners: function() {
        // Register form submission
        const registerForm = document.getElementById('registerVisitorForm');
        if (registerForm) {
            registerForm.addEventListener('submit', this.handleRegisterSubmit.bind(this));
        }

        // Visitor list search
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('keyup', this.handleSearch.bind(this));
        }

        // Edit form
        const editForm = document.getElementById('editVisitorForm');
        if (editForm) {
            editForm.addEventListener('submit', this.handleEditSubmit.bind(this));
        }

        // Check-in/Check-out buttons
        document.querySelectorAll('.btn-checkin').forEach(btn => {
            btn.addEventListener('click', this.handleCheckIn.bind(this));
        });

        document.querySelectorAll('.btn-checkout').forEach(btn => {
            btn.addEventListener('click', this.handleCheckOut.bind(this));
        });

        // Date filter
        const dateFilter = document.getElementById('dateFilter');
        if (dateFilter) {
            dateFilter.addEventListener('change', this.handleDateFilter.bind(this));
        }

        // Report generation
        const generateReportBtn = document.getElementById('generateReportBtn');
        if (generateReportBtn) {
            generateReportBtn.addEventListener('click', this.generateReport.bind(this));
        }
    },

    handleRegisterSubmit: function(e) {
        e.preventDefault();

        const formData = new FormData(document.getElementById('registerVisitorForm'));
        
        // Validation
        if (!this.validateForm(formData)) {
            return;
        }

        const submitBtn = e.target.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Registering...';

        fetch('php/register.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                this.showMessage('Visitor registered successfully! Visitor ID: ' + data.visitor_id, 'success');
                document.getElementById('registerVisitorForm').reset();
                setTimeout(() => {
                    window.location.href = 'visitor-list.html';
                }, 2000);
            } else {
                this.showMessage(data.message || 'Error registering visitor', 'error');
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-check"></i> Register Visitor';
            }
        })
        .catch(err => {
            this.showMessage('Error: ' + err.message, 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Register Visitor';
        });
    },

    handleEditSubmit: function(e) {
        e.preventDefault();

        const formData = new FormData(document.getElementById('editVisitorForm'));
        const submitBtn = e.target.querySelector('button[type="submit"]');

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating...';

        fetch('php/update.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                this.showMessage('Visitor information updated successfully', 'success');
                setTimeout(() => {
                    window.location.href = 'visitor-list.html';
                }, 2000);
            } else {
                this.showMessage(data.message || 'Error updating visitor', 'error');
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-check"></i> Update Visitor';
            }
        })
        .catch(err => {
            this.showMessage('Error: ' + err.message, 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Update Visitor';
        });
    },

    handleCheckIn: function(e) {
        const visitorId = e.currentTarget.getAttribute('data-visitor-id');
        
        fetch('php/checkin.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `visitor_id=${visitorId}`
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                this.showMessage('Check-in recorded successfully', 'success');
                setTimeout(() => {
                    location.reload();
                }, 1500);
            } else {
                this.showMessage(data.message || 'Error recording check-in', 'error');
            }
        })
        .catch(err => this.showMessage('Error: ' + err.message, 'error'));
    },

    handleCheckOut: function(e) {
        const visitorId = e.currentTarget.getAttribute('data-visitor-id');
        
        fetch('php/checkout.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `visitor_id=${visitorId}`
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                this.showMessage('Check-out recorded successfully', 'success');
                setTimeout(() => {
                    location.reload();
                }, 1500);
            } else {
                this.showMessage(data.message || 'Error recording check-out', 'error');
            }
        })
        .catch(err => this.showMessage('Error: ' + err.message, 'error'));
    },

    handleSearch: function(e) {
        const searchTerm = e.currentTarget.value.trim().toLowerCase();
        
        if (searchTerm.length === 0) {
            this.loadVisitors();
            return;
        }

        fetch(`php/search.php?q=${encodeURIComponent(searchTerm)}`)
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    this.displayVisitors(data.visitors);
                }
            })
            .catch(err => console.error('Search error:', err));
    },

    handleDateFilter: function(e) {
        const date = e.currentTarget.value;
        
        fetch(`php/fetch.php?date=${encodeURIComponent(date)}`)
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    this.displayVisitors(data.visitors);
                }
            })
            .catch(err => console.error('Filter error:', err));
    },

    loadVisitors: function() {
        fetch('php/fetch.php')
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    this.displayVisitors(data.visitors);
                }
            })
            .catch(err => console.error('Error loading visitors:', err));
    },

    displayVisitors: function(visitors) {
        const tbody = document.querySelector('.visitors-table tbody');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (visitors.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center">No visitors found</td></tr>';
            return;
        }

        visitors.forEach(visitor => {
            const row = document.createElement('tr');
            const statusClass = visitor.status === 'Inside' ? 'badge-info' : 'badge-success';
            const checkInTime = visitor.check_in ? new Date(visitor.check_in).toLocaleTimeString() : 'N/A';
            const checkOutTime = visitor.check_out ? new Date(visitor.check_out).toLocaleTimeString() : 'N/A';

            row.innerHTML = `
                <td>${visitor.visitor_id}</td>
                <td>${visitor.visitor_name}</td>
                <td>${visitor.mobile}</td>
                <td>${visitor.company}</td>
                <td>${checkInTime}</td>
                <td>${checkOutTime}</td>
                <td><span class="badge ${statusClass}">${visitor.status}</span></td>
                <td>
                    <div class="btn-group gap-10">
                        <a href="register-visitor.html?edit=${visitor.id}" class="btn btn-primary btn-small">Edit</a>
                        <button class="btn btn-danger btn-small" onclick="deleteVisitor(${visitor.id})">Delete</button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
    },

    generateReport: function() {
        const reportType = document.getElementById('reportType').value;
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;

        if (!reportType || !startDate || !endDate) {
            this.showMessage('Please select report type and date range', 'error');
            return;
        }

        const url = `php/generate_report.php?type=${reportType}&start=${startDate}&end=${endDate}`;
        
        fetch(url)
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    this.displayReport(data.report);
                } else {
                    this.showMessage(data.message || 'Error generating report', 'error');
                }
            })
            .catch(err => this.showMessage('Error: ' + err.message, 'error'));
    },

    displayReport: function(report) {
        const reportContainer = document.getElementById('reportContainer');
        if (!reportContainer) return;

        let html = '<div class="card"><div class="card-header"><h3>Report</h3></div><div class="table-container"><table>';
        html += '<thead><tr><th>Visitor ID</th><th>Name</th><th>Mobile</th><th>Company</th><th>Check-in</th><th>Check-out</th><th>Status</th></tr></thead>';
        html += '<tbody>';

        report.forEach(visitor => {
            const checkInTime = visitor.check_in ? new Date(visitor.check_in).toLocaleString() : 'N/A';
            const checkOutTime = visitor.check_out ? new Date(visitor.check_out).toLocaleString() : 'N/A';
            
            html += `<tr>
                <td>${visitor.visitor_id}</td>
                <td>${visitor.visitor_name}</td>
                <td>${visitor.mobile}</td>
                <td>${visitor.company}</td>
                <td>${checkInTime}</td>
                <td>${checkOutTime}</td>
                <td><span class="badge badge-${visitor.status === 'Inside' ? 'info' : 'success'}">${visitor.status}</span></td>
            </tr>`;
        });

        html += '</tbody></table></div><div style="padding: 20px; text-align: right;"><button class="btn btn-primary" onclick="window.print()"><i class="fas fa-print"></i> Print Report</button></div></div>';

        reportContainer.innerHTML = html;
    },

    validateForm: function(formData) {
        const requiredFields = ['visitor_name', 'mobile', 'email', 'company', 'purpose', 'person_to_meet', 'department', 'id_type', 'id_number'];
        
        for (const field of requiredFields) {
            if (!formData.get(field)) {
                this.showMessage(`${field.replace('_', ' ')} is required`, 'error');
                return false;
            }
        }

        // Validate email
        const email = formData.get('email');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            this.showMessage('Please enter a valid email address', 'error');
            return false;
        }

        // Validate mobile
        const mobile = formData.get('mobile');
        const mobileRegex = /^[0-9]{10}$/;
        if (!mobileRegex.test(mobile.replace(/[^0-9]/g, ''))) {
            this.showMessage('Please enter a valid 10-digit mobile number', 'error');
            return false;
        }

        return true;
    },

    showMessage: function(message, type) {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type}`;
        alertDiv.textContent = message;

        const messageContainer = document.querySelector('.page-content') || document.body;
        messageContainer.insertBefore(alertDiv, messageContainer.firstChild);

        setTimeout(() => {
            alertDiv.remove();
        }, 5000);
    },

    checkSession: function() {
        fetch('php/check_session.php')
            .then(response => response.json())
            .then(data => {
                if (!data.logged_in) {
                    window.location.href = 'index.html';
                }
            })
            .catch(err => console.error('Session check error:', err));
    }
};

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    VisitorModule.init();
});

// Global delete function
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
                alert('Error: ' + (data.message || 'Unknown error'));
            }
        })
        .catch(err => alert('Error: ' + err.message));
    }
}
