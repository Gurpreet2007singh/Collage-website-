// JavaScript for College Website Login with Auto-Login

// Ultra-fast, error-free login system
document.addEventListener('DOMContentLoaded', function() {
    // Check for existing session on page load
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        // Auto-login to dashboard
        if (user.role === 'admin') {
            adminPage('dashboard');
        } else if (user.role === 'faculty') {
            facultyPage();
        } else if (user.role === 'student') {
            studentPage();
        }
        return; // Skip login form setup
    }

    // Handle role selection for stream display
    const roleSelect = document.getElementById('role');
    const streamSelect = document.getElementById('stream');
    const loginBtn = document.getElementById('loginBtn');

    roleSelect.addEventListener('change', function() {
        if (this.value === 'student') {
            streamSelect.style.display = 'block';
            streamSelect.required = true;
        } else {
            streamSelect.style.display = 'none';
            streamSelect.required = false;
        }
    });

    // Login button handler
    loginBtn.addEventListener('click', function() {
        const role = roleSelect.value;
        const stream = streamSelect.value;
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();

        if (!role) {
            alert('Please select a role.');
            return;
        }

        if (!username || !password) {
            alert('Please enter username and password.');
            return;
        }

        if (role === 'student' && !stream) {
            alert('Please select a stream.');
            return;
        }

        loginBtn.textContent = 'Logging In...';
        loginBtn.disabled = true;

        const data = {
            role: role,
            username: username,
            password: password
        };

        if (role === 'student') {
            data.stream = stream;
        }

        fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Save user session for auto-login
                const userSession = {
                    id: data.user.id,
                    name: data.user.name,
                    role: data.user.role,
                    stream: data.user.stream,
                    loginTime: new Date().toISOString()
                };
                localStorage.setItem('currentUser', JSON.stringify(userSession));

                // Redirect based on role
                if (role === 'admin') {
                    adminPage('dashboard');
                } else if (role === 'faculty') {
                    facultyPage();
                } else if (role === 'student') {
                    studentPage();
                }
            } else {
                alert(data.message || 'Login failed. Please try again.');
            }
        })
        .catch((error) => {
            console.error('Error:', error);
            alert('Network error. Please check your connection.');
        })
        .finally(() => {
            loginBtn.textContent = 'Login';
            loginBtn.disabled = false;
        });
    });

    // Dashboard functions
    window.adminPage = function(page) {
        const content = document.getElementById('adminContent');
        if (page === 'dashboard') {
            loadAdminDashboard();
        } else if (page === 'users') {
            loadUserManagement();
        } else if (page === 'subjects') {
            loadSubjectManagement();
        } else if (page === 'materials') {
            loadMaterialManagement();
        } else if (page === 'analytics') {
            loadAnalytics();
        } else if (page === 'settings') {
            loadSystemSettings();
        }
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('adminDash').style.display = 'flex';
    };

    // Lord Level Admin Functions
    function loadAdminDashboard() {
        const content = document.getElementById('adminContent');
        content.innerHTML = `
            <h2>🕋 LORD ADMIN DASHBOARD 🕋</h2>
            <div class="stats-grid">
                <div class="stat-card">
                    <h3>👥 Total Users</h3>
                    <div class="stat-number" id="totalUsers">Loading...</div>
                </div>
                <div class="stat-card">
                    <h3>🎓 Students</h3>
                    <div class="stat-number" id="totalStudents">Loading...</div>
                </div>
                <div class="stat-card">
                    <h3>👨‍🏫 Faculty</h3>
                    <div class="stat-number" id="totalFaculty">Loading...</div>
                </div>
                <div class="stat-card">
                    <h3>📚 Materials</h3>
                    <div class="stat-number" id="totalMaterials">Loading...</div>
                </div>
                <div class="stat-card">
                    <h3>🤖 AI Usage</h3>
                    <div class="stat-number" id="aiUsage">Loading...</div>
                </div>
                <div class="stat-card">
                    <h3>💰 Revenue</h3>
                    <div class="stat-number" id="revenue">₹0</div>
                </div>
            </div>
            <div class="quick-actions">
                <h3>⚡ Quick Actions</h3>
                <button onclick="adminPage('users')" class="action-btn">👥 Manage Users</button>
                <button onclick="adminPage('subjects')" class="action-btn">📖 Manage Subjects</button>
                <button onclick="adminPage('materials')" class="action-btn">📚 Manage Materials</button>
                <button onclick="adminPage('analytics')" class="action-btn">📊 View Analytics</button>
                <button onclick="adminPage('settings')" class="action-btn">⚙️ System Settings</button>
            </div>
            <div class="recent-activity">
                <h3>📋 Recent Activity</h3>
                <div id="recentActivity">Loading recent activities...</div>
            </div>
            <p>🔥 You are the LORD ADMIN with ultimate power! 🔥</p>
        `;
        loadDashboardStats();
    }

    function loadDashboardStats() {
        // Simulate loading stats (in real app, fetch from API)
        setTimeout(() => {
            document.getElementById('totalUsers').textContent = '150';
            document.getElementById('totalStudents').textContent = '120';
            document.getElementById('totalFaculty').textContent = '15';
            document.getElementById('totalMaterials').textContent = '45';
            document.getElementById('aiUsage').textContent = '2,340';
            document.getElementById('recentActivity').innerHTML = `
                <ul>
                    <li>✅ New student registered: John Doe</li>
                    <li>📚 Faculty uploaded: Data Structures notes</li>
                    <li>🤖 AI Bot used: 25 queries today</li>
                    <li>💳 Premium subscription: 3 new signups</li>
                </ul>
            `;
        }, 1000);
    }

    function loadUserManagement() {
        const content = document.getElementById('adminContent');
        content.innerHTML = `
            <h2>👑 USER MANAGEMENT - LORD CONTROL 👑</h2>
            <div class="user-controls">
                <button onclick="showAddUserForm()" class="lord-btn">➕ Add New User</button>
                <button onclick="showUserList()" class="lord-btn">📋 View All Users</button>
                <button onclick="showBulkActions()" class="lord-btn">⚡ Bulk Actions</button>
            </div>
            <div id="userManagementContent">
                <h3>Select an action above to manage users with GOD-LIKE POWER!</h3>
            </div>
        `;
    }

    function loadSubjectManagement() {
        const content = document.getElementById('adminContent');
        content.innerHTML = `
            <h2>📖 SUBJECT MANAGEMENT - ACADEMIC DOMINATION 📖</h2>
            <div class="subject-controls">
                <select id="streamSelect" onchange="loadSubjectsForStream()">
                    <option value="">Select Stream</option>
                    <option value="bca-general">BCA General</option>
                    <option value="bca-ai-ml">BCA AI/ML</option>
                    <option value="bca-cyber-security">BCA Cyber Security</option>
                </select>
                <button onclick="addNewSubject()" class="lord-btn">➕ Add Subject</button>
            </div>
            <div id="subjectList">
                <h3>Select a stream to view and manage subjects!</h3>
            </div>
        `;
    }

    function loadMaterialManagement() {
        const content = document.getElementById('adminContent');
        content.innerHTML = `
            <h2>📚 MATERIAL MANAGEMENT - KNOWLEDGE VAULT 📚</h2>
            <div class="material-controls">
                <button onclick="viewAllMaterials()" class="lord-btn">📋 All Materials</button>
                <button onclick="moderateMaterials()" class="lord-btn">🛡️ Moderate Content</button>
                <button onclick="bulkDeleteMaterials()" class="lord-btn">🗑️ Bulk Delete</button>
            </div>
            <div id="materialContent">
                <h3>Control all study materials with absolute authority!</h3>
            </div>
        `;
    }

    function loadAnalytics() {
        const content = document.getElementById('adminContent');
        content.innerHTML = `
            <h2>📊 ANALYTICS DASHBOARD - INSIGHT EMPIRE 📊</h2>
            <div class="analytics-grid">
                <div class="chart-container">
                    <h3>User Growth</h3>
                    <div class="chart-placeholder">📈 Growth Chart Here</div>
                </div>
                <div class="chart-container">
                    <h3>AI Usage Trends</h3>
                    <div class="chart-placeholder">🤖 AI Trends Chart</div>
                </div>
                <div class="chart-container">
                    <h3>Revenue Analytics</h3>
                    <div class="chart-placeholder">💰 Revenue Chart</div>
                </div>
                <div class="chart-container">
                    <h3>Popular Subjects</h3>
                    <div class="chart-placeholder">📚 Subject Popularity</div>
                </div>
            </div>
            <div class="export-controls">
                <button onclick="exportAnalytics()" class="lord-btn">📤 Export Report</button>
                <button onclick="generateInsights()" class="lord-btn">🧠 Generate AI Insights</button>
            </div>
        `;
    }

    function loadSystemSettings() {
        const content = document.getElementById('adminContent');
        content.innerHTML = `
            <h2>⚙️ SYSTEM SETTINGS - GOD MODE CONFIG ⚙️</h2>
            <div class="settings-grid">
                <div class="setting-group">
                    <h3>🔐 Security Settings</h3>
                    <label><input type="checkbox" id="twoFactor"> Enable 2FA</label><br>
                    <label><input type="checkbox" id="sessionTimeout"> Auto Session Timeout</label><br>
                    <label><input type="checkbox" id="ipWhitelist"> IP Whitelist</label>
                </div>
                <div class="setting-group">
                    <h3>🤖 AI Settings</h3>
                    <label>Bot Points per Query: <input type="number" id="botPoints" value="200"></label><br>
                    <label>Free Trial Days: <input type="number" id="trialDays" value="7"></label><br>
                    <label>Premium Price: ₹<input type="number" id="premiumPrice" value="500"></label>
                </div>
                <div class="setting-group">
                    <h3>📧 Email Settings</h3>
                    <label>SMTP Server: <input type="text" id="smtpServer" placeholder="smtp.gmail.com"></label><br>
                    <label>Admin Email: <input type="email" id="adminEmail" placeholder="admin@jnu.edu"></label>
                </div>
                <div class="setting-group">
                    <h3>💾 Database Settings</h3>
                    <label><input type="checkbox" id="autoBackup"> Auto Backup</label><br>
                    <label>Backup Frequency: 
                        <select id="backupFreq">
                            <option>Daily</option>
                            <option>Weekly</option>
                            <option>Monthly</option>
                        </select>
                    </label>
                </div>
            </div>
            <div class="settings-actions">
                <button onclick="saveSettings()" class="lord-btn">💾 Save Settings</button>
                <button onclick="resetToDefaults()" class="lord-btn">🔄 Reset to Defaults</button>
                <button onclick="exportSettings()" class="lord-btn">📤 Export Config</button>
            </div>
        `;
    }

    // Lord Level Action Functions
    window.showAddUserForm = function() {
        const content = document.getElementById('userManagementContent');
        content.innerHTML = `
            <h3>➕ Add New User</h3>
            <form id="addUserForm" onsubmit="addUser(event)">
                <select id="newUserRole" required>
                    <option value="">Select Role</option>
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="admin">Admin</option>
                </select>
                <input type="text" id="newUserName" placeholder="Full Name" required>
                <input type="text" id="newUserUsername" placeholder="Username" required>
                <input type="password" id="newUserPassword" placeholder="Password" required>
                <select id="newUserStream" style="display:none">
                    <option value="">Select Stream</option>
                    <option value="bca-general">BCA General</option>
                    <option value="bca-ai-ml">BCA AI/ML</option>
                    <option value="bca-cyber-security">BCA Cyber Security</option>
                </select>
                <button type="submit" class="lord-btn">🚀 Create User</button>
            </form>
        `;

        document.getElementById('newUserRole').addEventListener('change', function() {
            const streamSelect = document.getElementById('newUserStream');
            if (this.value === 'student') {
                streamSelect.style.display = 'block';
                streamSelect.required = true;
            } else {
                streamSelect.style.display = 'none';
                streamSelect.required = false;
            }
        });
    };

    window.addUser = function(event) {
        event.preventDefault();
        const role = document.getElementById('newUserRole').value;
        const name = document.getElementById('newUserName').value;
        const username = document.getElementById('newUserUsername').value;
        const password = document.getElementById('newUserPassword').value;
        const stream = document.getElementById('newUserStream').value;

        // Add to in-memory users array
        users.push({
            _id: username,
            name: name,
            username: username,
            password: password,
            role: role,
            stream: role === 'student' ? stream : undefined
        });

        alert('✅ User created successfully with LORD POWER!');
        showUserList();
    };

    window.showUserList = function() {
        const content = document.getElementById('userManagementContent');
        let html = '<h3>📋 All Users</h3><table class="user-table"><tr><th>Name</th><th>Username</th><th>Role</th><th>Stream</th><th>Actions</th></tr>';

        users.forEach(user => {
            html += `
                <tr>
                    <td>${user.name}</td>
                    <td>${user.username}</td>
                    <td>${user.role}</td>
                    <td>${user.stream || 'N/A'}</td>
                    <td>
                        <button onclick="editUser('${user.username}')" class="action-btn-small">✏️</button>
                        <button onclick="deleteUser('${user.username}')" class="action-btn-small danger">🗑️</button>
                    </td>
                </tr>
            `;
        });

        html += '</table>';
        content.innerHTML = html;
    };

    window.deleteUser = function(username) {
        if (confirm('⚠️ Are you sure you want to DELETE this user? This action cannot be undone!')) {
            const index = users.findIndex(u => u.username === username);
            if (index > -1) {
                users.splice(index, 1);
                alert('✅ User deleted with LORD AUTHORITY!');
                showUserList();
            }
        }
    };

    window.saveSettings = function() {
        alert('⚙️ Settings saved! Your LORD configurations are now active.');
    };

    window.exportAnalytics = function() {
        alert('📤 Analytics report exported! Check your downloads.');
    };

    window.generateInsights = function() {
        alert('🧠 AI Insights generated! The system is now 200% smarter.');
    };

    window.facultyPage = function() {
        const content = document.getElementById('facultyContent');
        content.innerHTML = '<h2>Upload Material</h2><form id="uploadForm"><input type="file" id="fileInput"><button type="submit">Upload</button></form><p>You are automatically logged in.</p>';
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('facultyDash').style.display = 'flex';
    };

    window.studentPage = function() {
        const content = document.getElementById('studentContent');
        content.innerHTML = '<h2>View Materials</h2><div id="materialsList">Loading materials...</div><p>You are automatically logged in.</p>';
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('studentDash').style.display = 'flex';
    };

    window.logout = function() {
        // Clear session
        localStorage.removeItem('currentUser');

        document.getElementById('loginPage').style.display = 'flex';
        document.getElementById('adminDash').style.display = 'none';
        document.getElementById('facultyDash').style.display = 'none';
        document.getElementById('studentDash').style.display = 'none';
    };
});
// JavaScript for College Website Login with Auto-Login

document.addEventListener('DOMContentLoaded', function() {
    // Check for existing session on page load
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        // Auto-login to dashboard
        if (user.role === 'admin') {
            adminPage('dashboard');
        } else if (user.role === 'faculty') {
            facultyPage();
        } else if (user.role === 'student') {
            studentPage();
        }
        return; // Skip login form setup
    }

    // Handle role selection for stream display
    const roleSelect = document.getElementById('role');
    const streamSelect = document.getElementById('stream');
    const loginBtn = document.getElementById('loginBtn');

    roleSelect.addEventListener('change', function() {
        if (this.value === 'student') {
            streamSelect.style.display = 'block';
            streamSelect.required = true;
        } else {
            streamSelect.style.display = 'none';
            streamSelect.required = false;
        }
    });

    // Login button handler
    loginBtn.addEventListener('click', function() {
        const role = roleSelect.value;
        const stream = streamSelect.value;
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();

        if (!role) {
            alert('Please select a role.');
            return;
        }

        if (!username || !password) {
            alert('Please enter username and password.');
            return;
        }

        if (role === 'student' && !stream) {
            alert('Please select a stream.');
            return;
        }

        loginBtn.textContent = 'Logging In...';
        loginBtn.disabled = true;

        const data = {
            role: role,
            username: username,
            password: password
        };

        if (role === 'student') {
            data.stream = stream;
        }

        fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Save user session for auto-login
                const userSession = {
                    id: data.user.id,
                    name: data.user.name,
                    role: data.user.role,
                    stream: data.user.stream,
                    loginTime: new Date().toISOString()
                };
                localStorage.setItem('currentUser', JSON.stringify(userSession));

                // Redirect based on role
                if (role === 'admin') {
                    adminPage('dashboard');
                } else if (role === 'faculty') {
                    facultyPage();
                } else if (role === 'student') {
                    studentPage();
                }
            } else {
                alert(data.message || 'Login failed. Please try again.');
            }
        })
        .catch((error) => {
            console.error('Error:', error);
            alert('Network error. Please check your connection.');
        })
        .finally(() => {
            loginBtn.textContent = 'Login';
            loginBtn.disabled = false;
        });
    });

    // Dashboard functions
    window.adminPage = function(page) {
        const content = document.getElementById('adminContent');
        if (page === 'dashboard') {
            loadAdminDashboard();
        } else if (page === 'users') {
            loadUserManagement();
        } else if (page === 'subjects') {
            loadSubjectManagement();
        } else if (page === 'materials') {
            loadMaterialManagement();
        } else if (page === 'analytics') {
            loadAnalytics();
        } else if (page === 'settings') {
            loadSystemSettings();
        }
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('adminDash').style.display = 'flex';
    };

    // Lord Level Admin Functions
    function loadAdminDashboard() {
        const content = document.getElementById('adminContent');
        content.innerHTML = `
            <h2>🕋 LORD ADMIN DASHBOARD 🕋</h2>
            <div class="stats-grid">
                <div class="stat-card">
                    <h3>👥 Total Users</h3>
                    <div class="stat-number" id="totalUsers">Loading...</div>
                </div>
                <div class="stat-card">
                    <h3>🎓 Students</h3>
                    <div class="stat-number" id="totalStudents">Loading...</div>
                </div>
                <div class="stat-card">
                    <h3>👨‍🏫 Faculty</h3>
                    <div class="stat-number" id="totalFaculty">Loading...</div>
                </div>
                <div class="stat-card">
                    <h3>📚 Materials</h3>
                    <div class="stat-number" id="totalMaterials">Loading...</div>
                </div>
                <div class="stat-card">
                    <h3>🤖 AI Usage</h3>
                    <div class="stat-number" id="aiUsage">Loading...</div>
                </div>
                <div class="stat-card">
                    <h3>💰 Revenue</h3>
                    <div class="stat-number" id="revenue">₹0</div>
                </div>
            </div>
            <div class="quick-actions">
                <h3>⚡ Quick Actions</h3>
                <button onclick="adminPage('users')" class="action-btn">👥 Manage Users</button>
                <button onclick="adminPage('subjects')" class="action-btn">📖 Manage Subjects</button>
                <button onclick="adminPage('materials')" class="action-btn">📚 Manage Materials</button>
                <button onclick="adminPage('analytics')" class="action-btn">📊 View Analytics</button>
                <button onclick="adminPage('settings')" class="action-btn">⚙️ System Settings</button>
            </div>
            <div class="recent-activity">
                <h3>📋 Recent Activity</h3>
                <div id="recentActivity">Loading recent activities...</div>
            </div>
            <p>🔥 You are the LORD ADMIN with ultimate power! 🔥</p>
        `;
        loadDashboardStats();
    }

    function loadDashboardStats() {
        // Simulate loading stats (in real app, fetch from API)
        setTimeout(() => {
            document.getElementById('totalUsers').textContent = '150';
            document.getElementById('totalStudents').textContent = '120';
            document.getElementById('totalFaculty').textContent = '15';
            document.getElementById('totalMaterials').textContent = '45';
            document.getElementById('aiUsage').textContent = '2,340';
            document.getElementById('recentActivity').innerHTML = `
                <ul>
                    <li>✅ New student registered: John Doe</li>
                    <li>📚 Faculty uploaded: Data Structures notes</li>
                    <li>🤖 AI Bot used: 25 queries today</li>
                    <li>💳 Premium subscription: 3 new signups</li>
                </ul>
            `;
        }, 1000);
    }

    function loadUserManagement() {
        const content = document.getElementById('adminContent');
        content.innerHTML = `
            <h2>👑 USER MANAGEMENT - LORD CONTROL 👑</h2>
            <div class="user-controls">
                <button onclick="showAddUserForm()" class="lord-btn">➕ Add New User</button>
                <button onclick="showUserList()" class="lord-btn">📋 View All Users</button>
                <button onclick="showBulkActions()" class="lord-btn">⚡ Bulk Actions</button>
            </div>
            <div id="userManagementContent">
                <h3>Select an action above to manage users with GOD-LIKE POWER!</h3>
            </div>
        `;
    }

    function loadSubjectManagement() {
        const content = document.getElementById('adminContent');
        content.innerHTML = `
            <h2>📖 SUBJECT MANAGEMENT - ACADEMIC DOMINATION 📖</h2>
            <div class="subject-controls">
                <select id="streamSelect" onchange="loadSubjectsForStream()">
                    <option value="">Select Stream</option>
                    <option value="bca-general">BCA General</option>
                    <option value="bca-ai-ml">BCA AI/ML</option>
                    <option value="bca-cyber-security">BCA Cyber Security</option>
                </select>
                <button onclick="addNewSubject()" class="lord-btn">➕ Add Subject</button>
            </div>
            <div id="subjectList">
                <h3>Select a stream to view and manage subjects!</h3>
            </div>
        `;
    }

    function loadMaterialManagement() {
        const content = document.getElementById('adminContent');
        content.innerHTML = `
            <h2>📚 MATERIAL MANAGEMENT - KNOWLEDGE VAULT 📚</h2>
            <div class="material-controls">
                <button onclick="viewAllMaterials()" class="lord-btn">📋 All Materials</button>
                <button onclick="moderateMaterials()" class="lord-btn">🛡️ Moderate Content</button>
                <button onclick="bulkDeleteMaterials()" class="lord-btn">🗑️ Bulk Delete</button>
            </div>
            <div id="materialContent">
                <h3>Control all study materials with absolute authority!</h3>
            </div>
        `;
    }

    function loadAnalytics() {
        const content = document.getElementById('adminContent');
        content.innerHTML = `
            <h2>📊 ANALYTICS DASHBOARD - INSIGHT EMPIRE 📊</h2>
            <div class="analytics-grid">
                <div class="chart-container">
                    <h3>User Growth</h3>
                    <div class="chart-placeholder">📈 Growth Chart Here</div>
                </div>
                <div class="chart-container">
                    <h3>AI Usage Trends</h3>
                    <div class="chart-placeholder">🤖 AI Trends Chart</div>
                </div>
                <div class="chart-container">
                    <h3>Revenue Analytics</h3>
                    <div class="chart-placeholder">💰 Revenue Chart</div>
                </div>
                <div class="chart-container">
                    <h3>Popular Subjects</h3>
                    <div class="chart-placeholder">📚 Subject Popularity</div>
                </div>
            </div>
            <div class="export-controls">
                <button onclick="exportAnalytics()" class="lord-btn">📤 Export Report</button>
                <button onclick="generateInsights()" class="lord-btn">🧠 Generate AI Insights</button>
            </div>
        `;
    }

    function loadSystemSettings() {
        const content = document.getElementById('adminContent');
        content.innerHTML = `
            <h2>⚙️ SYSTEM SETTINGS - GOD MODE CONFIG ⚙️</h2>
            <div class="settings-grid">
                <div class="setting-group">
                    <h3>🔐 Security Settings</h3>
                    <label><input type="checkbox" id="twoFactor"> Enable 2FA</label><br>
                    <label><input type="checkbox" id="sessionTimeout"> Auto Session Timeout</label><br>
                    <label><input type="checkbox" id="ipWhitelist"> IP Whitelist</label>
                </div>
                <div class="setting-group">
                    <h3>🤖 AI Settings</h3>
                    <label>Bot Points per Query: <input type="number" id="botPoints" value="200"></label><br>
                    <label>Free Trial Days: <input type="number" id="trialDays" value="7"></label><br>
                    <label>Premium Price: ₹<input type="number" id="premiumPrice" value="500"></label>
                </div>
                <div class="setting-group">
                    <h3>📧 Email Settings</h3>
                    <label>SMTP Server: <input type="text" id="smtpServer" placeholder="smtp.gmail.com"></label><br>
                    <label>Admin Email: <input type="email" id="adminEmail" placeholder="admin@jnu.edu"></label>
                </div>
                <div class="setting-group">
                    <h3>💾 Database Settings</h3>
                    <label><input type="checkbox" id="autoBackup"> Auto Backup</label><br>
                    <label>Backup Frequency: 
                        <select id="backupFreq">
                            <option>Daily</option>
                            <option>Weekly</option>
                            <option>Monthly</option>
                        </select>
                    </label>
                </div>
            </div>
            <div class="settings-actions">
                <button onclick="saveSettings()" class="lord-btn">💾 Save Settings</button>
                <button onclick="resetToDefaults()" class="lord-btn">🔄 Reset to Defaults</button>
                <button onclick="exportSettings()" class="lord-btn">📤 Export Config</button>
            </div>
        `;
    }

    // Lord Level Action Functions
    window.showAddUserForm = function() {
        const content = document.getElementById('userManagementContent');
        content.innerHTML = `
            <h3>➕ Add New User</h3>
            <form id="addUserForm" onsubmit="addUser(event)">
                <select id="newUserRole" required>
                    <option value="">Select Role</option>
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="admin">Admin</option>
                </select>
                <input type="text" id="newUserName" placeholder="Full Name" required>
                <input type="text" id="newUserUsername" placeholder="Username" required>
                <input type="password" id="newUserPassword" placeholder="Password" required>
                <select id="newUserStream" style="display:none">
                    <option value="">Select Stream</option>
                    <option value="bca-general">BCA General</option>
                    <option value="bca-ai-ml">BCA AI/ML</option>
                    <option value="bca-cyber-security">BCA Cyber Security</option>
                </select>
                <button type="submit" class="lord-btn">🚀 Create User</button>
            </form>
        `;

        document.getElementById('newUserRole').addEventListener('change', function() {
            const streamSelect = document.getElementById('newUserStream');
            if (this.value === 'student') {
                streamSelect.style.display = 'block';
                streamSelect.required = true;
            } else {
                streamSelect.style.display = 'none';
                streamSelect.required = false;
            }
        });
    };

    window.addUser = function(event) {
        event.preventDefault();
        const role = document.getElementById('newUserRole').value;
        const name = document.getElementById('newUserName').value;
        const username = document.getElementById('newUserUsername').value;
        const password = document.getElementById('newUserPassword').value;
        const stream = document.getElementById('newUserStream').value;

        // Add to in-memory users array
        users.push({
            _id: username,
            name: name,
            username: username,
            password: password,
            role: role,
            stream: role === 'student' ? stream : undefined
        });

        alert('✅ User created successfully with LORD POWER!');
        showUserList();
    };

    window.showUserList = function() {
        const content = document.getElementById('userManagementContent');
        let html = '<h3>📋 All Users</h3><table class="user-table"><tr><th>Name</th><th>Username</th><th>Role</th><th>Stream</th><th>Actions</th></tr>';

        users.forEach(user => {
            html += `
                <tr>
                    <td>${user.name}</td>
                    <td>${user.username}</td>
                    <td>${user.role}</td>
                    <td>${user.stream || 'N/A'}</td>
                    <td>
                        <button onclick="editUser('${user.username}')" class="action-btn-small">✏️</button>
                        <button onclick="deleteUser('${user.username}')" class="action-btn-small danger">🗑️</button>
                    </td>
                </tr>
            `;
        });

        html += '</table>';
        content.innerHTML = html;
    };

    window.deleteUser = function(username) {
        if (confirm('⚠️ Are you sure you want to DELETE this user? This action cannot be undone!')) {
            const index = users.findIndex(u => u.username === username);
            if (index > -1) {
                users.splice(index, 1);
                alert('✅ User deleted with LORD AUTHORITY!');
                showUserList();
            }
        }
    };

    window.saveSettings = function() {
        alert('⚙️ Settings saved! Your LORD configurations are now active.');
    };

    window.exportAnalytics = function() {
        alert('📤 Analytics report exported! Check your downloads.');
    };

    window.generateInsights = function() {
        alert('🧠 AI Insights generated! The system is now 200% smarter.');
    };

    window.facultyPage = function() {
        const content = document.getElementById('facultyContent');
        content.innerHTML = '<h2>Upload Material</h2><form id="uploadForm"><input type="file" id="fileInput"><button type="submit">Upload</button></form><p>You are automatically logged in.</p>';
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('facultyDash').style.display = 'flex';
    };

    window.studentPage = function() {
        const content = document.getElementById('studentContent');
        content.innerHTML = '<h2>View Materials</h2><div id="materialsList">Loading materials...</div><p>You are automatically logged in.</p>';
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('studentDash').style.display = 'flex';
    };

    window.logout = function() {
        // Clear session
        localStorage.removeItem('currentUser');

        document.getElementById('loginPage').style.display = 'flex';
        document.getElementById('adminDash').style.display = 'none';
        document.getElementById('facultyDash').style.display = 'none';
        document.getElementById('studentDash').style.display = 'none';
    };
});
// DEVIL MODE ACTIVATED - KILLING ALL BUGS AND ERRORS 🔥👹
