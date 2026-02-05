const DATA_KEYS = {
    USERS: 'nvp_users',
    STUDENTS: 'nvp_students',
    TEACHERS: 'nvp_teachers',
    CLASSES: 'nvp_classes',
    MARKS: 'nvp_marks',
    ATTENDANCE: 'nvp_attendance',
    SETTINGS: 'nvp_settings'
};

const DataService = {
    init() {
        if (!localStorage.getItem(DATA_KEYS.USERS)) {
            this.seedData();
        }
    },

    seedData() {
        // Clear all
        localStorage.clear();

        // 1. Users
        const users = [
            { id: 'u1', username: 'admin', password: 'password123', role: 'admin', name: 'Principal' },
            { id: 'u2', username: 'teacher1', password: 'password123', role: 'teacher', relatedId: 't1', name: 'Ramesh Sir' },
            { id: 'u3', username: 'parent1', password: 'password123', role: 'student', relatedId: 's1', name: 'Suresh Patil' }
        ];

        // 2. Classes
        const classes = [
            { id: 'c1', name: '10th', section: 'A' },
            { id: 'c2', name: '9th', section: 'A' }
        ];

        // 3. Teachers
        const teachers = [
            { id: 't1', name: 'Ramesh Sir', email: 'ramesh@nvp.edu', assignedClassId: 'c1', assignedSubject: 'Mathematics' },
            { id: 't2', name: 'Geeta Madam', email: 'geeta@nvp.edu', assignedClassId: 'c2', assignedSubject: 'Science' }
        ];

        // 4. Students
        const students = [
            { id: 's1', name: 'Suresh Patil', rollNo: '101', classId: 'c1', parentName: 'Ganesh Patil' },
            { id: 's2', name: 'Priya Sharma', rollNo: '102', classId: 'c1', parentName: 'Rahul Sharma' },
            { id: 's3', name: 'Amit Kumar', rollNo: '103', classId: 'c1', parentName: 'Sunil Kumar' },
            { id: 's4', name: 'Deepa Rao', rollNo: '201', classId: 'c2', parentName: 'Mohan Rao' }
        ];

        // 5. Marks (Dummy data for Math & Science for Month 1)
        const marks = [
            // Suresh (Maths - 10th A)
            { id: 'm1', studentId: 's1', subject: 'Mathematics', marks: 85, total: 100, month: 'June' },
            { id: 'm2', studentId: 's1', subject: 'Science', marks: 78, total: 100, month: 'June' },
            // Priya
            { id: 'm3', studentId: 's2', subject: 'Mathematics', marks: 92, total: 100, month: 'June' },
            { id: 'm4', studentId: 's2', subject: 'Science', marks: 88, total: 100, month: 'June' }
        ];

        // 6. Attendance
        const attendance = [
            { id: 'a1', studentId: 's1', month: 'June', present: 22, total: 24 },
            { id: 'a2', studentId: 's1', month: 'July', present: 20, total: 24 },
            { id: 'a3', studentId: 's2', month: 'June', present: 24, total: 24 }
        ];

        // Save
        localStorage.setItem(DATA_KEYS.USERS, JSON.stringify(users));
        localStorage.setItem(DATA_KEYS.CLASSES, JSON.stringify(classes));
        localStorage.setItem(DATA_KEYS.TEACHERS, JSON.stringify(teachers));
        localStorage.setItem(DATA_KEYS.STUDENTS, JSON.stringify(students));
        localStorage.setItem(DATA_KEYS.MARKS, JSON.stringify(marks));
        localStorage.setItem(DATA_KEYS.ATTENDANCE, JSON.stringify(attendance));

        console.log('Database Seeded!');
    },

    // --- GENERIC GETTERS ---
    get(key) {
        return JSON.parse(localStorage.getItem(key)) || [];
    },

    save(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    },

    // --- SPECIFIC HELPERS ---
    getUsers() { return this.get(DATA_KEYS.USERS); },
    getStudents() { return this.get(DATA_KEYS.STUDENTS); },
    getTeachers() { return this.get(DATA_KEYS.TEACHERS); },
    getClasses() { return this.get(DATA_KEYS.CLASSES); },
    getMarks() { return this.get(DATA_KEYS.MARKS); },
    getAttendance() { return this.get(DATA_KEYS.ATTENDANCE); },

    // --- LOGIC ---
    getStudentById(id) {
        return this.getStudents().find(s => s.id === id);
    },

    getStudentsByClass(classId) {
        return this.getStudents().filter(s => s.classId === classId);
    },

    addStudent(student) {
        const students = this.getStudents();
        student.id = 's' + (students.length + 1) + Date.now();
        students.push(student);
        this.save(DATA_KEYS.STUDENTS, students);

        // Auto-create parent user
        const users = this.getUsers();
        users.push({
            id: 'u' + Date.now(),
            username: 'p_' + student.rollNo, // e.g., p_101
            password: 'password123',
            role: 'student',
            relatedId: student.id,
            name: student.name
        });
        this.save(DATA_KEYS.USERS, users);
    },

    addMarks(markData) {
        // markData: { studentId, subject, marks, total, month }
        const allMarks = this.getMarks();
        // Check if exists update
        const existingIndex = allMarks.findIndex(m =>
            m.studentId === markData.studentId &&
            m.subject === markData.subject &&
            m.month === markData.month
        );

        if (existingIndex > -1) {
            allMarks[existingIndex] = { ...allMarks[existingIndex], ...markData };
        } else {
            markData.id = 'm' + Date.now();
            allMarks.push(markData);
        }
        this.save(DATA_KEYS.MARKS, allMarks);
    },

    updateStudent(id, newData) {
        const students = this.getStudents();
        const index = students.findIndex(s => s.id === id);
        if (index > -1) {
            students[index] = { ...students[index], ...newData };
            this.save(DATA_KEYS.STUDENTS, students);

            // Also update the linked user name if it exists
            const users = this.getUsers();
            const userIndex = users.findIndex(u => u.relatedId === id);
            if (userIndex > -1) {
                users[userIndex].name = newData.name;
                this.save(DATA_KEYS.USERS, users);
            }
            return true;
        }
        return false;
    },

    deleteStudent(id) {
        let students = this.getStudents();
        students = students.filter(s => s.id !== id);
        this.save(DATA_KEYS.STUDENTS, students);

        // Remove linked user
        let users = this.getUsers();
        users = users.filter(u => u.relatedId !== id);
        this.save(DATA_KEYS.USERS, users);

        // Remove related marks/attendance ? (Optional: keeping for history or clean up)
        // For now, let's keep it simple
        return true;
    },

    // --- TEACHER CRUD ---
    addTeacher(teacherData) {
        const teachers = this.getTeachers();
        teacherData.id = 't' + Date.now();
        teachers.push(teacherData);
        this.save(DATA_KEYS.TEACHERS, teachers);

        // Auto-create teacher login
        const users = this.getUsers();
        // Generate simple username based on name or fallbacks
        const username = teacherData.name.split(' ')[0].toLowerCase() + Math.floor(Math.random() * 100);
        users.push({
            id: 'u' + Date.now(),
            username: username,
            password: 'password123',
            role: 'teacher',
            relatedId: teacherData.id,
            name: teacherData.name
        });
        this.save(DATA_KEYS.USERS, users);
        return { success: true, username };
    },

    updateTeacher(id, newData) {
        const teachers = this.getTeachers();
        const index = teachers.findIndex(t => t.id === id);
        if (index > -1) {
            teachers[index] = { ...teachers[index], ...newData };
            this.save(DATA_KEYS.TEACHERS, teachers);

            // Update linked user name
            const users = this.getUsers();
            const uIndex = users.findIndex(u => u.relatedId === id);
            if (uIndex > -1) {
                users[uIndex].name = newData.name;
                this.save(DATA_KEYS.USERS, users);
            }
            return true;
        }
        return false;
    },

    deleteTeacher(id) {
        let teachers = this.getTeachers();
        teachers = teachers.filter(t => t.id !== id);
        this.save(DATA_KEYS.TEACHERS, teachers);

        // Remove linked user
        let users = this.getUsers();
        users = users.filter(u => u.relatedId !== id);
        this.save(DATA_KEYS.USERS, users);
        return true;
    },

    // --- CLASS CRUD ---
    addClass(classData) {
        const classes = this.getClasses();
        // Simple ID gen
        classData.id = 'c' + Date.now();
        classes.push(classData);
        this.save(DATA_KEYS.CLASSES, classes);
    },

    updateClass(id, newData) {
        const classes = this.getClasses();
        const index = classes.findIndex(c => c.id === id);
        if (index > -1) {
            classes[index] = { ...classes[index], ...newData };
            this.save(DATA_KEYS.CLASSES, classes);
            return true;
        }
        return false;
    },

    deleteClass(id) {
        let classes = this.getClasses();
        classes = classes.filter(c => c.id !== id);
        this.save(DATA_KEYS.CLASSES, classes);
        // Note: Students in this class will be orphaned (or handle logic to unassign them)
        return true;
    },

    getStudentMarks(studentId) {
        return this.getMarks().filter(m => m.studentId === studentId);
    },

    getStudentAttendance(studentId) {
        return this.getAttendance().filter(a => a.studentId === studentId);
    },

    saveAttendance(attendanceData) {
        // attendanceData: { studentId, month, present, total }
        const allAtt = this.getAttendance();
        const index = allAtt.findIndex(a =>
            a.studentId === attendanceData.studentId &&
            a.month === attendanceData.month
        );

        if (index > -1) {
            allAtt[index] = { ...allAtt[index], ...attendanceData };
        } else {
            attendanceData.id = 'a' + Date.now() + Math.random();
            allAtt.push(attendanceData);
        }
        this.save(DATA_KEYS.ATTENDANCE, allAtt);
    },

    updatePassword(userId, newPassword) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === userId);
        if (index > -1) {
            users[index].password = newPassword;
            this.save(DATA_KEYS.USERS, users);
            return true;
        }
        return false;
    },

    calculateRank(classId) {
        // Get all students of this class
        const students = this.getStudentsByClass(classId);
        const marks = this.getMarks();

        const results = students.map(student => {
            const studentMarks = marks.filter(m => m.studentId === student.id);
            const total = studentMarks.reduce((sum, m) => sum + parseInt(m.marks), 0);
            const maxTotal = studentMarks.reduce((sum, m) => sum + parseInt(m.total), 0);
            const percentage = maxTotal > 0 ? ((total / maxTotal) * 100).toFixed(2) : 0;
            return {
                student,
                total,
                percentage: parseFloat(percentage)
            };
        });

        // Sort desc
        results.sort((a, b) => b.total - a.total);

        // Assign Rank
        return results.map((r, index) => ({ ...r, rank: index + 1 }));
    },

    getStats() {
        return {
            students: this.getStudents().length,
            teachers: this.getTeachers().length,
            classes: this.getClasses().length
        }
    }
};

// Auto-init on load
DataService.init();
