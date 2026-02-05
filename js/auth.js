const AuthService = {
    login(username, password) {
        const users = DataService.getUsers();
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            const sessionData = {
                id: user.id,
                name: user.name,
                role: user.role,
                relatedId: user.relatedId
            };
            localStorage.setItem('nvp_session', JSON.stringify(sessionData));
            return { success: true, user: sessionData };
        } else {
            return { success: false, message: 'Invalid credentials' };
        }
    },

    logout() {
        localStorage.removeItem('nvp_session');
        window.location.href = '../../index.html';
    },

    getUser() {
        return JSON.parse(localStorage.getItem('nvp_session'));
    },

    checkAuth(requiredRole) {
        const user = this.getUser();
        if (!user) {
            window.location.href = '../../pages/login.html';
            return null;
        }

        // Multi-role checks if needed (e.g. admin can access everything? No, specified role based)
        if (requiredRole && user.role !== requiredRole) {
            alert('Unauthorized Access');
            window.history.back(); // Go back or redirect
            return null;
        }
        return user;
    }
};
