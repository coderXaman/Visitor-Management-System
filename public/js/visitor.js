function getTodayDateString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

const TSSEZ_STORAGE_KEY = 'tssez_visitor_records_v2';
const CURRENT_TODAY_DATE = getTodayDateString();

// Initial Mock Seed Data matching Screenshots
const INITIAL_SEED_VISITORS = [
    {
        id: 1,
        visitor_id: 'TSSEZ-0005',
        visitor_name: 'Aman Kumar Sharma',
        mobile: '9341859565',
        email: 'amankumar@tatasteel.com',
        company: 'TATASTEEL',
        purpose: 'Official Meeting',
        person_to_meet: 'Aman',
        department: 'Human Resources (HR)',
        id_type: 'Company ID',
        id_number: 'TS-9842',
        check_in: `${CURRENT_TODAY_DATE} 01:24 PM`,
        check_out: `${CURRENT_TODAY_DATE} 05:56 PM`,
        visit_date: CURRENT_TODAY_DATE,
        status: 'Exited'
    },
    {
        id: 2,
        visitor_id: 'TSSEZ-0006',
        visitor_name: 'Aman Kumar Sharma',
        mobile: '9638527415',
        email: 'aman.projects@tatasteel.com',
        company: 'TATASTEEL',
        purpose: 'Official Meeting',
        person_to_meet: 'Aman',
        department: 'Operations & Projects',
        id_type: 'Company ID',
        id_number: '776680',
        check_in: `${CURRENT_TODAY_DATE} 01:27 PM`,
        check_out: `${CURRENT_TODAY_DATE} 05:58 PM`,
        visit_date: CURRENT_TODAY_DATE,
        status: 'Exited'
    },
    {
        id: 3,
        visitor_id: 'TSSEZ-0007',
        visitor_name: 'Rahul',
        mobile: '1785214145',
        email: 'rahul123@gmail.com',
        company: 'Tata steel special economic zone',
        purpose: 'Official Meeting',
        person_to_meet: 'Ajay',
        department: 'Human Resources (HR)',
        id_type: 'Company ID',
        id_number: '456321',
        check_in: `${CURRENT_TODAY_DATE} 02:00 PM`,
        check_out: `${CURRENT_TODAY_DATE} 06:08 PM`,
        visit_date: CURRENT_TODAY_DATE,
        status: 'Exited'
    }
];

const VisitorModule = {
    getUserSession: function() {
        const stored = localStorage.getItem('tssez_current_user');
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {}
        }
        return {
            name: 'Tata Admin',
            role: 'ADMINISTRATOR',
            avatar: 'T',
            username: 'admin'
        };
    },

    isAdmin: function() {
        const user = this.getUserSession();
        return user && user.role === 'ADMINISTRATOR';
    },

    getStorageRecords: function() {
        const stored = localStorage.getItem(TSSEZ_STORAGE_KEY);
        if (!stored) {
            localStorage.setItem(TSSEZ_STORAGE_KEY, JSON.stringify(INITIAL_SEED_VISITORS));
            return INITIAL_SEED_VISITORS;
        }
        try {
            const records = JSON.parse(stored);
            let modified = false;
            const todayStr = getTodayDateString();
            records.forEach(r => {
                if (!r.visit_date || r.visit_date === '2026-07-20' || r.visit_date === '20-07-2026') {
                    r.visit_date = todayStr;
                    if (r.check_in && (r.check_in.includes('2026-07-20') || r.check_in.includes('20-07-2026'))) {
                        r.check_in = r.check_in.replace(/2026-07-20|20-07-2026/, todayStr);
                    }
                    if (r.check_out && (r.check_out.includes('2026-07-20') || r.check_out.includes('20-07-2026'))) {
                        r.check_out = r.check_out.replace(/2026-07-20|20-07-2026/, todayStr);
                    }
                    modified = true;
                }
            });
            if (modified) {
                localStorage.setItem(TSSEZ_STORAGE_KEY, JSON.stringify(records));
            }
            return records;
        } catch (e) {
            return INITIAL_SEED_VISITORS;
        }
    },

    saveRecords: function(records) {
        localStorage.setItem(TSSEZ_STORAGE_KEY, JSON.stringify(records));
    },

    getNextVisitorId: function() {
        const records = this.getStorageRecords();
        if (records.length === 0) return 'TSSEZ-0001';
        let maxNum = 0;
        records.forEach(r => {
            if (r.visitor_id && r.visitor_id.startsWith('TSSEZ-')) {
                const num = parseInt(r.visitor_id.replace('TSSEZ-', ''), 10);
                if (!isNaN(num) && num > maxNum) maxNum = num;
            }
        });
        const nextNum = maxNum + 1;
        return 'TSSEZ-' + String(nextNum).padStart(4, '0');
    },

    init: function() {
        this.setupForm();
        this.loadVisitorList();
        this.updateHeaderDate();
        this.setupPassModal();
        this.updateRoleNoticeUI();
    },

    updateRoleNoticeUI: function() {
        const badgeEl = document.getElementById('role-notice-badge');
        if (!badgeEl) return;
        const user = this.getUserSession();
        if (this.isAdmin()) {
            badgeEl.innerHTML = `<span style="background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fas fa-user-cog"></i> Administrator (Full Access)</span>`;
        } else {
            badgeEl.innerHTML = `<span style="background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fas fa-shield-alt"></i> Security Guard Access (Register & View Only)</span>`;
        }
    },

    updateHeaderDate: function() {
        const dateElems = document.querySelectorAll('#header-date-pill, #currentDate');
        const today = new Date();
        const options = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
        const formattedDate = today.toLocaleDateString('en-US', options);
        dateElems.forEach(el => el.textContent = formattedDate);
    },

    setupForm: function() {
        const autoIdInput = document.getElementById('visitor_id_auto');
        if (autoIdInput) {
            autoIdInput.value = this.getNextVisitorId();
        }

        const todayStr = getTodayDateString();
        const visitDateInput = document.getElementById('visit_date');
        if (visitDateInput && !visitDateInput.value) {
            visitDateInput.value = todayStr;
        }

        const checkInInput = document.getElementById('check_in');
        if (checkInInput && !checkInInput.value) {
            const now = new Date();
            const h = String(now.getHours()).padStart(2, '0');
            const m = String(now.getMinutes()).padStart(2, '0');
            checkInInput.value = `${h}:${m}`;
        }

        const regForm = document.getElementById('registerVisitorForm');
        if (regForm) {
            regForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegistration(regForm);
            });
        }
    },

    handleRegistration: function(form) {
        const formData = new FormData(form);
        const todayDateStr = getTodayDateString();
        const visitDateVal = formData.get('visit_date') || todayDateStr;
        
        let checkInTimeVal = formData.get('check_in');
        if (!checkInTimeVal) {
            const now = new Date();
            checkInTimeVal = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else if (checkInTimeVal.includes(':') && !checkInTimeVal.includes('M')) {
            const [h, m] = checkInTimeVal.split(':');
            let hoursInt = parseInt(h, 10);
            const ampm = hoursInt >= 12 ? 'PM' : 'AM';
            hoursInt = hoursInt % 12 || 12;
            checkInTimeVal = `${String(hoursInt).padStart(2, '0')}:${m} ${ampm}`;
        }

        const newRecord = {
            id: Date.now(),
            visitor_id: document.getElementById('visitor_id_auto').value || this.getNextVisitorId(),
            visitor_name: formData.get('visitor_name'),
            mobile: formData.get('mobile'),
            email: formData.get('email'),
            company: formData.get('company'),
            purpose: formData.get('purpose'),
            person_to_meet: formData.get('person_to_meet'),
            department: formData.get('department'),
            id_type: formData.get('id_type'),
            id_number: formData.get('id_number'),
            visit_date: visitDateVal,
            check_in: `${visitDateVal} ${checkInTimeVal}`,
            check_out: 'N/A',
            status: 'Inside'
        };

        const records = this.getStorageRecords();
        records.unshift(newRecord);
        this.saveRecords(records);

        showCustomAlert({
            title: 'Registration Successful',
            message: `Visitor <strong>${newRecord.visitor_name}</strong> registered successfully!<br>Visitor ID: <strong>${newRecord.visitor_id}</strong>`,
            icon: 'fas fa-check-circle',
            buttonText: 'Continue to Visitor List'
        });
        setTimeout(() => {
            window.location.href = 'visitor-list.html';
        }, 1500);
    },

    loadVisitorList: function() {
        const tbody = document.getElementById('visitor-log-tbody');
        if (!tbody) return;

        const records = this.getStorageRecords();
        this.renderTableRows(tbody, records);
    },

    renderTableRows: function(tbody, records) {
        tbody.innerHTML = '';
        if (records.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" class="text-center" style="padding: 24px; color: #94a3b8;">No visitor records found</td></tr>';
            return;
        }

        const adminMode = this.isAdmin();

        records.forEach(r => {
            const tr = document.createElement('tr');
            const statusBadge = r.status === 'Inside'
                ? `<span class="badge-status badge-inside">INSIDE</span>`
                : `<span class="badge-status badge-exited">EXITED</span>`;

            // Security guards cannot see or execute delete button
            const deleteBtn = adminMode ? `
                <button class="btn btn-icon btn-icon-delete" title="Delete Record (Admin Only)" onclick="VisitorModule.deleteVisitor(${r.id})">
                    <i class="fas fa-trash-alt"></i>
                </button>
            ` : '';

            // Exit / Check-out button (Available to BOTH Guard & Admin for visitors currently INSIDE)
            const exitBtn = r.status === 'Inside' ? `
                <button class="btn btn-icon btn-icon-exit" title="Check-Out / Exit Visitor" onclick="VisitorModule.checkoutVisitor('${r.visitor_id}')">
                    <i class="fas fa-sign-out-alt"></i>
                </button>
            ` : `
                <button class="btn btn-icon" style="background:#f1f5f9; color:#cbd5e1; cursor:not-allowed;" title="Visitor Already Exited" disabled>
                    <i class="fas fa-check"></i>
                </button>
            `;

            tr.innerHTML = `
                <td class="visitor-id-text">${r.visitor_id}</td>
                <td>
                    <div style="font-weight: 700; color: #00254d;">${r.visitor_name}</div>
                    <div class="sub-info-text">${r.mobile} | ${r.email || ''}</div>
                </td>
                <td>${r.company}</td>
                <td>${r.purpose}</td>
                <td>
                    <div style="font-weight: 600;">${r.person_to_meet}</div>
                    <div class="sub-info-text">${r.department || ''}</div>
                </td>
                <td>${r.id_type || 'ID'} <br><span class="sub-info-text">${r.id_number || ''}</span></td>
                <td>
                    <div style="font-size: 11px; color: #16a34a;"><i class="fas fa-sign-in-alt"></i> ${r.check_in || 'N/A'}</div>
                    <div style="font-size: 11px; color: #64748b;"><i class="fas fa-sign-out-alt"></i> ${r.check_out || 'N/A'}</div>
                </td>
                <td>${statusBadge}</td>
                <td>
                    <div style="display: flex; gap: 6px;">
                        <button class="btn btn-icon btn-icon-pass" title="Print Gate Pass" onclick="VisitorModule.openPassModal('${r.visitor_id}')">
                            <i class="fas fa-id-card"></i>
                        </button>
                        ${exitBtn}
                        <button class="btn btn-icon btn-icon-edit" title="Edit Visitor Details" onclick="VisitorModule.editVisitor('${r.visitor_id}')">
                            <i class="fas fa-pen"></i>
                        </button>
                        ${deleteBtn}
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    },

    checkoutVisitor: function(idOrVisitorId) {
        let records = this.getStorageRecords();
        const index = records.findIndex(r => r.visitor_id === idOrVisitorId || r.id == idOrVisitorId);
        if (index !== -1) {
            const visitor = records[index];
            showCustomConfirm({
                title: 'Gate Exit Clearance',
                message: `Confirm checkout for visitor:<br><strong>${visitor.visitor_name}</strong> (${visitor.visitor_id})?`,
                icon: 'fas fa-door-open',
                confirmText: 'Confirm Check-Out',
                confirmClass: 'btn-warning',
                onConfirm: () => {
                    const todayStr = visitor.visit_date || '2026-07-20';
                    const now = new Date();
                    let hours = now.getHours();
                    const minutes = String(now.getMinutes()).padStart(2, '0');
                    const ampm = hours >= 12 ? 'PM' : 'AM';
                    hours = hours % 12;
                    hours = hours ? hours : 12;
                    const formattedHours = String(hours).padStart(2, '0');
                    const timeFormatted = `${formattedHours}:${minutes} ${ampm}`;

                    records[index].status = 'Exited';
                    records[index].check_out = `${todayStr} ${timeFormatted}`;
                    this.saveRecords(records);

                    showCustomAlert({
                        title: 'Checkout Complete',
                        message: `Visitor <strong>${visitor.visitor_name}</strong> (${visitor.visitor_id}) checked out successfully at ${records[index].check_out}.`,
                        icon: 'fas fa-check-circle'
                    });
                    
                    const tbody = document.getElementById('visitor-log-tbody');
                    if (tbody) {
                        this.loadVisitorList();
                    }
                    if (typeof DashboardModule !== 'undefined' && DashboardModule.updateDashboardMetrics) {
                        DashboardModule.updateDashboardMetrics();
                    }
                }
            });
        }
    },

    filterVisitors: function() {
        const nameVal = (document.getElementById('filter_name')?.value || '').toLowerCase().trim();
        const mobileVal = (document.getElementById('filter_mobile')?.value || '').toLowerCase().trim();
        const idVal = (document.getElementById('filter_id')?.value || '').toLowerCase().trim();
        const dateVal = document.getElementById('filter_date')?.value || '';

        const records = this.getStorageRecords();
        const filtered = records.filter(r => {
            const matchName = !nameVal || (r.visitor_name && r.visitor_name.toLowerCase().includes(nameVal));
            const matchMobile = !mobileVal || (r.mobile && r.mobile.includes(mobileVal));
            const matchId = !idVal || (r.visitor_id && r.visitor_id.toLowerCase().includes(idVal));
            const matchDate = !dateVal || (r.visit_date && r.visit_date === dateVal);
            return matchName && matchMobile && matchId && matchDate;
        });

        const tbody = document.getElementById('visitor-log-tbody');
        if (tbody) {
            this.renderTableRows(tbody, filtered);
        }
    },

    resetFilters: function() {
        ['filter_name', 'filter_mobile', 'filter_id', 'filter_date'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        this.loadVisitorList();
    },

    deleteVisitor: function(id) {
        if (!this.isAdmin()) {
            showCustomAlert({
                title: 'Access Restricted',
                message: 'Security Officers / Guards are authorized to register and view visitor details only. Record deletion is restricted to Administrators.',
                icon: 'fas fa-shield-alt'
            });
            return;
        }
        let records = this.getStorageRecords();
        const visitor = records.find(r => r.id === id);
        if (!visitor) return;

        showCustomConfirm({
            title: 'Delete Visitor Record',
            message: `Are you sure you want to permanently delete record for <strong>${visitor.visitor_name}</strong> (${visitor.visitor_id})?`,
            icon: 'fas fa-trash-alt',
            confirmText: 'Delete Record',
            confirmClass: 'btn-danger',
            onConfirm: () => {
                records = records.filter(r => r.id !== id);
                this.saveRecords(records);
                this.loadVisitorList();
                if (typeof DashboardModule !== 'undefined' && DashboardModule.updateDashboardMetrics) {
                    DashboardModule.updateDashboardMetrics();
                }
            }
        });
    },

    editVisitor: function(visitorId) {
        const records = this.getStorageRecords();
        const visitor = records.find(r => r.visitor_id === visitorId);
        if (!visitor) return;

        let editModal = document.getElementById('editVisitorModal');
        if (!editModal) {
            this.createEditModalHTML();
            editModal = document.getElementById('editVisitorModal');
        }

        document.getElementById('edit_visitor_id_hidden').value = visitor.id;
        document.getElementById('edit_visitor_id_display').value = visitor.visitor_id;
        document.getElementById('edit_visitor_name').value = visitor.visitor_name || '';
        document.getElementById('edit_mobile').value = visitor.mobile || '';
        document.getElementById('edit_email').value = visitor.email || '';
        document.getElementById('edit_company').value = visitor.company || '';
        document.getElementById('edit_purpose').value = visitor.purpose || '';
        document.getElementById('edit_person_to_meet').value = visitor.person_to_meet || '';
        document.getElementById('edit_department').value = visitor.department || '';
        document.getElementById('edit_status').value = visitor.status || 'Inside';
        document.getElementById('edit_check_out').value = (visitor.check_out && visitor.check_out !== 'N/A') ? visitor.check_out : '';

        editModal.classList.add('active');
    },

    saveVisitorEdit: function() {
        const recordId = parseInt(document.getElementById('edit_visitor_id_hidden').value, 10);
        let records = this.getStorageRecords();
        const index = records.findIndex(r => r.id === recordId);

        if (index !== -1) {
            records[index].visitor_name = document.getElementById('edit_visitor_name').value;
            records[index].mobile = document.getElementById('edit_mobile').value;
            records[index].email = document.getElementById('edit_email').value;
            records[index].company = document.getElementById('edit_company').value;
            records[index].purpose = document.getElementById('edit_purpose').value;
            records[index].person_to_meet = document.getElementById('edit_person_to_meet').value;
            records[index].department = document.getElementById('edit_department').value;
            
            const newStatus = document.getElementById('edit_status').value;
            records[index].status = newStatus;
            
            const checkOutVal = document.getElementById('edit_check_out').value;
            if (newStatus === 'Exited') {
                records[index].check_out = checkOutVal || new Date().toLocaleString();
            } else {
                records[index].check_out = checkOutVal || 'N/A';
            }

            this.saveRecords(records);
            showCustomAlert({
                title: 'Visitor Updated',
                message: 'Visitor details updated successfully!',
                icon: 'fas fa-check-circle'
            });
            this.closeEditModal();
            this.loadVisitorList();
        }
    },

    closeEditModal: function() {
        const modal = document.getElementById('editVisitorModal');
        if (modal) {
            modal.classList.remove('active');
        }
    },

    createEditModalHTML: function() {
        if (document.getElementById('editVisitorModal')) return;

        const modalDiv = document.createElement('div');
        modalDiv.className = 'modal-overlay';
        modalDiv.id = 'editVisitorModal';
        modalDiv.innerHTML = `
            <div class="pass-card-container" style="max-width: 560px;">
                <div class="pass-header-banner" style="background: linear-gradient(135deg, #00254d, #004b93);">
                    <h2>EDIT VISITOR DETAILS</h2>
                    <p style="letter-spacing: 1px;">TSSEZ SECURITY MANAGEMENT</p>
                </div>
                <div class="pass-body" style="padding: 20px;">
                    <form id="editVisitorForm" onsubmit="event.preventDefault(); VisitorModule.saveVisitorEdit();">
                        <input type="hidden" id="edit_visitor_id_hidden">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
                            <div>
                                <label class="form-label">VISITOR ID</label>
                                <input type="text" id="edit_visitor_id_display" class="form-input" disabled style="background:#f1f5f9;">
                            </div>
                            <div>
                                <label class="form-label">STATUS</label>
                                <select id="edit_status" class="form-select" required>
                                    <option value="Inside">Inside</option>
                                    <option value="Exited">Exited</option>
                                </select>
                            </div>
                            <div>
                                <label class="form-label">VISITOR NAME</label>
                                <input type="text" id="edit_visitor_name" class="form-input" required>
                            </div>
                            <div>
                                <label class="form-label">MOBILE</label>
                                <input type="text" id="edit_mobile" class="form-input" required>
                            </div>
                            <div>
                                <label class="form-label">EMAIL</label>
                                <input type="email" id="edit_email" class="form-input">
                            </div>
                            <div>
                                <label class="form-label">COMPANY</label>
                                <input type="text" id="edit_company" class="form-input" required>
                            </div>
                            <div>
                                <label class="form-label">PURPOSE</label>
                                <input type="text" id="edit_purpose" class="form-input" required>
                            </div>
                            <div>
                                <label class="form-label">PERSON TO MEET</label>
                                <input type="text" id="edit_person_to_meet" class="form-input" required>
                            </div>
                            <div>
                                <label class="form-label">DEPARTMENT</label>
                                <input type="text" id="edit_department" class="form-input">
                            </div>
                            <div>
                                <label class="form-label">CHECK-OUT TIME</label>
                                <input type="text" id="edit_check_out" class="form-input" placeholder="e.g. 2026-07-20 05:30 PM">
                            </div>
                        </div>
                        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px;">
                            <button type="button" class="btn btn-secondary" onclick="VisitorModule.closeEditModal()">Cancel</button>
                            <button type="submit" class="btn btn-navy" style="background:#004b93;"><i class="fas fa-save"></i> Save Changes</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modalDiv);
    },

    openPassModal: function(visitorId) {
        const records = this.getStorageRecords();
        const visitor = records.find(r => r.visitor_id === visitorId);
        if (!visitor) return;

        document.getElementById('pass_id_display').textContent = `PASS ID: ${visitor.visitor_id}`;
        document.getElementById('pass_name_display').textContent = visitor.visitor_name;
        document.getElementById('pass_contact_display').textContent = `${visitor.mobile} | ${visitor.email || ''}`;
        document.getElementById('pass_company_display').textContent = visitor.company;
        document.getElementById('pass_purpose_display').textContent = visitor.purpose;
        document.getElementById('pass_host_display').textContent = `${visitor.person_to_meet} (${visitor.department || 'TSSEZ'})`;
        document.getElementById('pass_idproof_display').textContent = `${visitor.id_type || 'ID Proof'} - ${visitor.id_number || ''}`;
        document.getElementById('pass_checkin_display').textContent = visitor.check_in;

        const modal = document.getElementById('gatePassModal');
        if (modal) {
            modal.classList.add('active');
        }
    },

    closePassModal: function() {
        const modal = document.getElementById('gatePassModal');
        if (modal) {
            modal.classList.remove('active');
        }
    },

    setupPassModal: function() {
        const closeBtn = document.getElementById('closePassModalBtn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closePassModal());
        }
    }
};

window.checkoutVisitor = function(idOrVisitorId) {
    VisitorModule.checkoutVisitor(idOrVisitorId);
};

document.addEventListener('DOMContentLoaded', function() {
    VisitorModule.init();
});
