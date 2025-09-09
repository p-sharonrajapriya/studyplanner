class StudyPlannerApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.timer = null;
        this.timerInterval = null;
        this.timerMode = 'pomodoro';
        this.focusTime = 25;
        this.breakTime = 5;
        this.customTime = 25;
        this.isTimerRunning = false;
        this.currentTimerTime = this.focusTime * 60;
        this.isBreakTime = false;
        this.totalStudyTime = parseInt(localStorage.getItem('totalStudyTime')) || 0;
        
        this.motivationalQuotes = [
            { quote: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
            { quote: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
            { quote: "Education is the most powerful weapon which you can use to change the world.", author: "Nelson Mandela" },
            { quote: "The expert in anything was once a beginner.", author: "Helen Hayes" },
            { quote: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
            { quote: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
            { quote: "The only impossible journey is the one you never begin.", author: "Tony Robbins" },
            { quote: "Learning never exhausts the mind.", author: "Leonardo da Vinci" }
        ];

        this.init();
    }

    init() {
        this.setTheme(this.currentTheme);
        this.setupEventListeners();
        this.showPage(this.currentPage);
        this.updateDashboard();
        this.updateCalendar();
        this.displayDailyQuote();
        this.loadAllData();
        this.updateTimerDisplay();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.getAttribute('data-page');
                this.showPage(page);
                this.setActiveNavItem(item);
            });
        });

        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Tasks
        document.getElementById('add-task-btn').addEventListener('click', () => {
            this.showTaskInput();
        });
        document.getElementById('save-task-btn').addEventListener('click', () => {
            this.saveTask();
        });
        document.getElementById('cancel-task-btn').addEventListener('click', () => {
            this.hideTaskInput();
        });

        // Calendar
        document.getElementById('add-event-btn').addEventListener('click', () => {
            this.showEventInput();
        });
        document.getElementById('save-event-btn').addEventListener('click', () => {
            this.saveEvent();
        });
        document.getElementById('cancel-event-btn').addEventListener('click', () => {
            this.hideEventInput();
        });
        document.getElementById('prev-month').addEventListener('click', () => {
            this.changeMonth(-1);
        });
        document.getElementById('next-month').addEventListener('click', () => {
            this.changeMonth(1);
        });

        // Courses
        document.getElementById('add-course-btn').addEventListener('click', () => {
            this.showCourseInput();
        });
        document.getElementById('save-course-btn').addEventListener('click', () => {
            this.saveCourse();
        });
        document.getElementById('cancel-course-btn').addEventListener('click', () => {
            this.hideCourseInput();
        });

        // Timer
        document.getElementById('pomodoro-mode').addEventListener('click', () => {
            this.setTimerMode('pomodoro');
        });
        document.getElementById('custom-mode').addEventListener('click', () => {
            this.setTimerMode('custom');
        });
        document.getElementById('start-timer').addEventListener('click', () => {
            this.startTimer();
        });
        document.getElementById('pause-timer').addEventListener('click', () => {
            this.pauseTimer();
        });
        document.getElementById('reset-timer').addEventListener('click', () => {
            this.resetTimer();
        });

        // Timer settings
        document.getElementById('focus-time-slider').addEventListener('input', (e) => {
            this.focusTime = parseInt(e.target.value);
            document.getElementById('focus-time-value').textContent = this.focusTime;
            if (!this.isTimerRunning && !this.isBreakTime) {
                this.currentTimerTime = this.focusTime * 60;
                this.updateTimerDisplay();
            }
        });

        document.getElementById('break-time-slider').addEventListener('input', (e) => {
            this.breakTime = parseInt(e.target.value);
            document.getElementById('break-time-value').textContent = this.breakTime;
        });

        document.getElementById('custom-time-slider').addEventListener('input', (e) => {
            this.customTime = parseInt(e.target.value);
            document.getElementById('custom-time-value').textContent = this.customTime;
            if (!this.isTimerRunning && this.timerMode === 'custom') {
                this.currentTimerTime = this.customTime * 60;
                this.updateTimerDisplay();
            }
        });

        // Sound controls
        document.querySelectorAll('.sound-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.setAmbientSound(btn.getAttribute('data-sound'));
            });
        });

        // Exams
        document.getElementById('add-exam-btn').addEventListener('click', () => {
            this.showExamInput();
        });
        document.getElementById('save-exam-btn').addEventListener('click', () => {
            this.saveExam();
        });
        document.getElementById('cancel-exam-btn').addEventListener('click', () => {
            this.hideExamInput();
        });

        // Notes
        document.getElementById('add-note-btn').addEventListener('click', () => {
            this.showNoteInput();
        });
        document.getElementById('save-note-btn').addEventListener('click', () => {
            this.saveNote();
        });
        document.getElementById('cancel-note-btn').addEventListener('click', () => {
            this.hideNoteInput();
        });

        // Enter key handlers
        document.getElementById('task-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.saveTask();
        });
    }

    setTheme(theme) {
        this.currentTheme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        const themeIcon = document.querySelector('#theme-toggle i');
        if (theme === 'dark') {
            themeIcon.className = 'fas fa-sun';
        } else {
            themeIcon.className = 'fas fa-moon';
        }
    }

    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }

    showPage(pageId) {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        document.getElementById(`${pageId}-page`).classList.add('active');
        this.currentPage = pageId;

        // Update data when switching to specific pages
        if (pageId === 'dashboard') {
            this.updateDashboard();
        } else if (pageId === 'tasks') {
            this.loadTasks();
        } else if (pageId === 'calendar') {
            this.updateCalendar();
        } else if (pageId === 'courses') {
            this.loadCourses();
        } else if (pageId === 'exams') {
            this.loadExams();
        } else if (pageId === 'notes') {
            this.loadNotes();
        }
    }

    setActiveNavItem(activeItem) {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        activeItem.classList.add('active');
    }

    displayDailyQuote() {
        const today = new Date().toDateString();
        const savedQuoteDate = localStorage.getItem('quoteDate');
        
        if (savedQuoteDate !== today) {
            const randomQuote = this.motivationalQuotes[Math.floor(Math.random() * this.motivationalQuotes.length)];
            localStorage.setItem('dailyQuote', JSON.stringify(randomQuote));
            localStorage.setItem('quoteDate', today);
        }

        const savedQuote = JSON.parse(localStorage.getItem('dailyQuote') || '{}');
        if (savedQuote.quote) {
            document.getElementById('daily-quote').textContent = savedQuote.quote;
            document.querySelector('.motivation-card small').textContent = `- ${savedQuote.author}`;
        }
    }

    updateDashboard() {
        // Update date
        const now = new Date();
        document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Update stats
        const tasks = this.getTasks();
        const todayTasks = tasks.filter(task => {
            const taskDate = new Date(task.date).toDateString();
            return taskDate === now.toDateString();
        });
        const completedTasks = todayTasks.filter(task => task.completed);

        document.getElementById('tasks-completed').textContent = `${completedTasks.length}/${todayTasks.length}`;
        document.getElementById('task-streak').textContent = this.getTaskStreak();
        
        const hours = Math.floor(this.totalStudyTime / 3600);
        const minutes = Math.floor((this.totalStudyTime % 3600) / 60);
        document.getElementById('study-time').textContent = `${hours}h ${minutes}m`;

        // Next exam
        const exams = this.getExams();
        const upcomingExams = exams
            .filter(exam => new Date(exam.date) > now)
            .sort((a, b) => new Date(a.date) - new Date(b.date));
        
        if (upcomingExams.length > 0) {
            const nextExam = upcomingExams[0];
            const daysUntil = Math.ceil((new Date(nextExam.date) - now) / (1000 * 60 * 60 * 24));
            document.getElementById('next-exam').textContent = `${nextExam.subject} (${daysUntil}d)`;
        }

        // Today's tasks
        this.displayTodayTasks(todayTasks);
    }

    displayTodayTasks(tasks) {
        const container = document.getElementById('today-tasks');
        if (tasks.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-color); opacity: 0.6;">No tasks for today. Add some tasks to get started!</p>';
            return;
        }

        container.innerHTML = tasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}" style="margin-bottom: 0.5rem;">
                <input type="checkbox" ${task.completed ? 'checked' : ''} 
                       onclick="studyApp.toggleTask('${task.id}')" class="task-checkbox">
                <span class="task-content">${task.text}</span>
                <span class="task-priority priority-${task.priority}">${task.priority}</span>
            </div>
        `).join('');
    }

    // Tasks functionality
    showTaskInput() {
        document.getElementById('task-input-card').style.display = 'block';
        document.getElementById('task-input').focus();
    }

    hideTaskInput() {
        document.getElementById('task-input-card').style.display = 'none';
        document.getElementById('task-input').value = '';
        document.getElementById('task-priority').value = 'medium';
    }

    saveTask() {
        const text = document.getElementById('task-input').value.trim();
        const priority = document.getElementById('task-priority').value;

        if (!text) return;

        const task = {
            id: Date.now().toString(),
            text: text,
            priority: priority,
            completed: false,
            date: new Date().toISOString(),
            createdAt: new Date().toISOString()
        };

        const tasks = this.getTasks();
        tasks.push(task);
        localStorage.setItem('tasks', JSON.stringify(tasks));

        this.hideTaskInput();
        this.loadTasks();
        this.updateDashboard();
    }

    loadTasks() {
        const tasks = this.getTasks();
        const container = document.getElementById('tasks-list');
        
        if (tasks.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-color); opacity: 0.6;">No tasks yet. Add your first task above!</p>';
            return;
        }

        // Group tasks by date
        const groupedTasks = tasks.reduce((groups, task) => {
            const date = new Date(task.date).toDateString();
            if (!groups[date]) groups[date] = [];
            groups[date].push(task);
            return groups;
        }, {});

        container.innerHTML = Object.entries(groupedTasks)
            .sort(([a], [b]) => new Date(b) - new Date(a))
            .map(([date, dateTasks]) => `
                <div class="task-group" style="margin-bottom: 2rem;">
                    <h4 style="color: var(--primary-brown); margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
                        ${date === new Date().toDateString() ? 'Today' : new Date(date).toLocaleDateString()}
                    </h4>
                    ${dateTasks.map(task => `
                        <div class="task-item ${task.completed ? 'completed' : ''}">
                            <input type="checkbox" ${task.completed ? 'checked' : ''} 
                                   onchange="studyApp.toggleTask('${task.id}')" class="task-checkbox">
                            <span class="task-content">${task.text}</span>
                            <span class="task-priority priority-${task.priority}">${task.priority}</span>
                            <button onclick="studyApp.deleteTask('${task.id}')" class="task-delete">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    `).join('')}
                </div>
            `).join('');

        // Update streak display
        document.getElementById('streak-count').textContent = `${this.getTaskStreak()} day streak`;
    }

    getTasks() {
        return JSON.parse(localStorage.getItem('tasks') || '[]');
    }

    toggleTask(taskId) {
        const tasks = this.getTasks();
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            task.completedAt = task.completed ? new Date().toISOString() : null;
            localStorage.setItem('tasks', JSON.stringify(tasks));
            this.loadTasks();
            this.updateDashboard();
        }
    }

    deleteTask(taskId) {
        const tasks = this.getTasks();
        const filteredTasks = tasks.filter(t => t.id !== taskId);
        localStorage.setItem('tasks', JSON.stringify(filteredTasks));
        this.loadTasks();
        this.updateDashboard();
    }

    getTaskStreak() {
        const tasks = this.getTasks();
        const today = new Date();
        let streak = 0;
        
        for (let i = 0; i < 30; i++) { // Check last 30 days
            const checkDate = new Date(today);
            checkDate.setDate(today.getDate() - i);
            const dateStr = checkDate.toDateString();
            
            const dayTasks = tasks.filter(task => new Date(task.date).toDateString() === dateStr);
            if (dayTasks.length === 0) break;
            
            const completedTasks = dayTasks.filter(task => task.completed);
            if (completedTasks.length === dayTasks.length && dayTasks.length > 0) {
                streak++;
            } else {
                break;
            }
        }
        
        return streak;
    }

    // Calendar functionality
    updateCalendar() {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        this.currentMonth = currentMonth;
        this.currentYear = currentYear;
        
        this.renderCalendar();
    }

    changeMonth(direction) {
        this.currentMonth += direction;
        if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        } else if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        }
        this.renderCalendar();
    }

    renderCalendar() {
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];

        document.getElementById('calendar-title').textContent = 
            `${monthNames[this.currentMonth]} ${this.currentYear}`;

        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());

        const calendarGrid = document.getElementById('calendar-grid');
        calendarGrid.innerHTML = '';

        // Day headers
        const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayHeaders.forEach(day => {
            const dayHeader = document.createElement('div');
            dayHeader.className = 'calendar-day-header';
            dayHeader.textContent = day;
            dayHeader.style.cssText = `
                background: var(--primary-brown);
                color: white;
                font-weight: 600;
                text-align: center;
                padding: 1rem;
            `;
            calendarGrid.appendChild(dayHeader);
        });

        // Calendar days
        const events = this.getEvents();
        const exams = this.getExams();
        const today = new Date();

        for (let i = 0; i < 42; i++) {
            const currentDate = new Date(startDate);
            currentDate.setDate(startDate.getDate() + i);
            
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            dayElement.textContent = currentDate.getDate();

            // Check if date is today
            if (currentDate.toDateString() === today.toDateString()) {
                dayElement.classList.add('today');
            }

            // Check if date is in current month
            if (currentDate.getMonth() !== this.currentMonth) {
                dayElement.style.opacity = '0.3';
            }

            // Check for events
            const dateStr = currentDate.toISOString().split('T')[0];
            const dayEvents = events.filter(event => event.date === dateStr);
            const dayExams = exams.filter(exam => exam.date === dateStr);

            if (dayExams.length > 0) {
                dayElement.classList.add('has-exam');
                dayElement.title = dayExams.map(exam => exam.subject).join(', ');
            } else if (dayEvents.length > 0) {
                dayElement.classList.add('has-event');
                dayElement.title = dayEvents.map(event => event.title).join(', ');
            }

            calendarGrid.appendChild(dayElement);
        }
    }

    showEventInput() {
        document.getElementById('event-input-card').style.display = 'block';
        document.getElementById('event-date').value = new Date().toISOString().split('T')[0];
    }

    hideEventInput() {
        document.getElementById('event-input-card').style.display = 'none';
        document.getElementById('event-title').value = '';
        document.getElementById('event-date').value = '';
        document.getElementById('event-type').value = 'assignment';
    }

    saveEvent() {
        const title = document.getElementById('event-title').value.trim();
        const date = document.getElementById('event-date').value;
        const type = document.getElementById('event-type').value;

        if (!title || !date) return;

        const event = {
            id: Date.now().toString(),
            title: title,
            date: date,
            type: type,
            createdAt: new Date().toISOString()
        };

        const events = this.getEvents();
        events.push(event);
        localStorage.setItem('events', JSON.stringify(events));

        this.hideEventInput();
        this.renderCalendar();
    }

    getEvents() {
        return JSON.parse(localStorage.getItem('events') || '[]');
    }

    // Courses functionality
    showCourseInput() {
        document.getElementById('course-input-card').style.display = 'block';
        document.getElementById('course-name').focus();
    }

    hideCourseInput() {
        document.getElementById('course-input-card').style.display = 'none';
        document.getElementById('course-name').value = '';
        document.getElementById('course-syllabus').value = '';
    }

    saveCourse() {
        const name = document.getElementById('course-name').value.trim();
        const syllabusText = document.getElementById('course-syllabus').value.trim();

        if (!name || !syllabusText) return;

        const syllabusItems = syllabusText.split('\n').filter(item => item.trim());
        
        const course = {
            id: Date.now().toString(),
            name: name,
            syllabus: syllabusItems.map(item => ({
                id: Date.now().toString() + Math.random(),
                text: item.trim(),
                completed: false
            })),
            createdAt: new Date().toISOString()
        };

        const courses = this.getCourses();
        courses.push(course);
        localStorage.setItem('courses', JSON.stringify(courses));

        this.hideCourseInput();
        this.loadCourses();
    }

    loadCourses() {
        const courses = this.getCourses();
        const container = document.getElementById('courses-list');

        if (courses.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-color); opacity: 0.6;">No courses yet. Add your first course above!</p>';
            return;
        }

        container.innerHTML = courses.map(course => {
            const completedCount = course.syllabus.filter(item => item.completed).length;
            const totalCount = course.syllabus.length;
            const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

            return `
                <div class="course-card">
                    <div class="course-header">
                        <h3 class="course-name">${course.name}</h3>
                        <button onclick="studyApp.deleteCourse('${course.id}')" class="delete-btn">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                    <div class="course-progress">
                        <div class="progress-info" style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                            <span>Progress: ${completedCount}/${totalCount}</span>
                            <span>${Math.round(progressPercent)}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progressPercent}%"></div>
                        </div>
                    </div>
                    <ul class="syllabus-list">
                        ${course.syllabus.map(item => `
                            <li class="syllabus-item ${item.completed ? 'completed' : ''}">
                                <input type="checkbox" ${item.completed ? 'checked' : ''} 
                                       onchange="studyApp.toggleSyllabusItem('${course.id}', '${item.id}')" 
                                       class="syllabus-checkbox">
                                <span>${item.text}</span>
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `;
        }).join('');
    }

    getCourses() {
        return JSON.parse(localStorage.getItem('courses') || '[]');
    }

    toggleSyllabusItem(courseId, itemId) {
        const courses = this.getCourses();
        const course = courses.find(c => c.id === courseId);
        if (course) {
            const item = course.syllabus.find(i => i.id === itemId);
            if (item) {
                item.completed = !item.completed;
                localStorage.setItem('courses', JSON.stringify(courses));
                this.loadCourses();
            }
        }
    }

    deleteCourse(courseId) {
        if (confirm('Are you sure you want to delete this course?')) {
            const courses = this.getCourses();
            const filteredCourses = courses.filter(c => c.id !== courseId);
            localStorage.setItem('courses', JSON.stringify(filteredCourses));
            this.loadCourses();
        }
    }

    // Timer functionality
    setTimerMode(mode) {
        this.timerMode = mode;
        document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`${mode}-mode`).classList.add('active');
        
        document.getElementById('pomodoro-settings').style.display = mode === 'pomodoro' ? 'block' : 'none';
        document.getElementById('custom-settings').style.display = mode === 'custom' ? 'block' : 'none';
        
        if (!this.isTimerRunning) {
            this.currentTimerTime = (mode === 'pomodoro' ? this.focusTime : this.customTime) * 60;
            this.isBreakTime = false;
            this.updateTimerDisplay();
        }
    }

    startTimer() {
        this.isTimerRunning = true;
        document.getElementById('start-timer').style.display = 'none';
        document.getElementById('pause-timer').style.display = 'inline-flex';
        
        const startTime = Date.now();
        this.timerInterval = setInterval(() => {
            this.currentTimerTime--;
            this.updateTimerDisplay();
            
            if (this.currentTimerTime <= 0) {
                this.timerComplete();
            }
        }, 1000);
    }

    pauseTimer() {
        this.isTimerRunning = false;
        clearInterval(this.timerInterval);
        document.getElementById('start-timer').style.display = 'inline-flex';
        document.getElementById('pause-timer').style.display = 'none';
    }

    resetTimer() {
        this.isTimerRunning = false;
        clearInterval(this.timerInterval);
        document.getElementById('start-timer').style.display = 'inline-flex';
        document.getElementById('pause-timer').style.display = 'none';
        
        this.isBreakTime = false;
        this.currentTimerTime = (this.timerMode === 'pomodoro' ? this.focusTime : this.customTime) * 60;
        this.updateTimerDisplay();
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.currentTimerTime / 60);
        const seconds = this.currentTimerTime % 60;
        document.getElementById('timer-time').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Update progress circle
        const totalTime = this.timerMode === 'pomodoro' 
            ? (this.isBreakTime ? this.breakTime : this.focusTime) * 60
            : this.customTime * 60;
        const progress = ((totalTime - this.currentTimerTime) / totalTime) * 100;
        const progressElement = document.getElementById('timer-progress');
        progressElement.style.background = `conic-gradient(var(--primary-brown) ${progress * 3.6}deg, transparent 0deg)`;
    }

    timerComplete() {
        clearInterval(this.timerInterval);
        this.isTimerRunning = false;
        document.getElementById('start-timer').style.display = 'inline-flex';
        document.getElementById('pause-timer').style.display = 'none';
        
        // Play notification sound (if available)
        this.playNotificationSound();
        
        if (this.timerMode === 'pomodoro') {
            if (!this.isBreakTime) {
                // Focus session completed, start break
                this.totalStudyTime += this.focusTime * 60;
                localStorage.setItem('totalStudyTime', this.totalStudyTime.toString());
                
                alert('Focus session completed! Time for a break.');
                this.isBreakTime = true;
                this.currentTimerTime = this.breakTime * 60;
            } else {
                // Break completed
                alert('Break time over! Ready for another focus session?');
                this.isBreakTime = false;
                this.currentTimerTime = this.focusTime * 60;
            }
        } else {
            // Custom timer completed
            this.totalStudyTime += this.customTime * 60;
            localStorage.setItem('totalStudyTime', this.totalStudyTime.toString());
            alert('Timer completed!');
            this.currentTimerTime = this.customTime * 60;
        }
        
        this.updateTimerDisplay();
        this.updateDashboard();
    }

    playNotificationSound() {
        // Create a simple beep sound
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.5);
    }

    setAmbientSound(soundType) {
        document.querySelectorAll('.sound-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-sound="${soundType}"]`).classList.add('active');
        
        // In a real app, you would load and play audio files here
        console.log(`Ambient sound set to: ${soundType}`);
    }

    // Exams functionality
    showExamInput() {
        document.getElementById('exam-input-card').style.display = 'block';
        document.getElementById('exam-date').value = new Date().toISOString().split('T')[0];
        document.getElementById('exam-subject').focus();
    }

    hideExamInput() {
        document.getElementById('exam-input-card').style.display = 'none';
        document.getElementById('exam-subject').value = '';
        document.getElementById('exam-date').value = '';
        document.getElementById('exam-time').value = '';
        document.getElementById('exam-topics').value = '';
    }

    saveExam() {
        const subject = document.getElementById('exam-subject').value.trim();
        const date = document.getElementById('exam-date').value;
        const time = document.getElementById('exam-time').value;
        const topics = document.getElementById('exam-topics').value.trim();

        if (!subject || !date) return;

        const exam = {
            id: Date.now().toString(),
            subject: subject,
            date: date,
            time: time,
            topics: topics,
            createdAt: new Date().toISOString()
        };

        const exams = this.getExams();
        exams.push(exam);
        localStorage.setItem('exams', JSON.stringify(exams));

        this.hideExamInput();
        this.loadExams();
        this.updateDashboard();
        this.renderCalendar();
    }

    loadExams() {
        const exams = this.getExams();
        const container = document.getElementById('exams-list');

        if (exams.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-color); opacity: 0.6;">No exams scheduled yet. Add your first exam above!</p>';
            return;
        }

        const now = new Date();
        const sortedExams = exams.sort((a, b) => new Date(a.date) - new Date(b.date));

        container.innerHTML = sortedExams.map(exam => {
            const examDate = new Date(exam.date);
            const daysUntil = Math.ceil((examDate - now) / (1000 * 60 * 60 * 24));
            const isPast = examDate < now;
            
            let countdownText = '';
            let countdownClass = '';
            
            if (isPast) {
                countdownText = 'Past';
                countdownClass = 'past';
            } else if (daysUntil === 0) {
                countdownText = 'Today';
                countdownClass = 'urgent';
            } else if (daysUntil === 1) {
                countdownText = 'Tomorrow';
                countdownClass = 'urgent';
            } else if (daysUntil <= 7) {
                countdownText = `${daysUntil} days`;
                countdownClass = 'urgent';
            } else {
                countdownText = `${daysUntil} days`;
                countdownClass = '';
            }

            return `
                <div class="exam-card ${isPast ? 'past-exam' : ''}" style="${isPast ? 'opacity: 0.6;' : ''}">
                    <div class="exam-header">
                        <h3 class="exam-subject">${exam.subject}</h3>
                        <span class="exam-countdown ${countdownClass}">${countdownText}</span>
                    </div>
                    <div class="exam-date">
                        ${examDate.toLocaleDateString()} ${exam.time ? `at ${exam.time}` : ''}
                    </div>
                    ${exam.topics ? `
                        <div class="exam-topics">
                            <strong>Topics to review:</strong>
                            <p>${exam.topics}</p>
                        </div>
                    ` : ''}
                    <div style="text-align: right; margin-top: 1rem;">
                        <button onclick="studyApp.deleteExam('${exam.id}')" class="delete-btn">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    getExams() {
        return JSON.parse(localStorage.getItem('exams') || '[]');
    }

    deleteExam(examId) {
        if (confirm('Are you sure you want to delete this exam?')) {
            const exams = this.getExams();
            const filteredExams = exams.filter(e => e.id !== examId);
            localStorage.setItem('exams', JSON.stringify(filteredExams));
            this.loadExams();
            this.updateDashboard();
            this.renderCalendar();
        }
    }

    // Notes functionality
    showNoteInput() {
        document.getElementById('note-input-card').style.display = 'block';
        document.getElementById('note-title').focus();
    }

    hideNoteInput() {
        document.getElementById('note-input-card').style.display = 'none';
        document.getElementById('note-title').value = '';
        document.getElementById('note-content').value = '';
    }

    saveNote() {
        const title = document.getElementById('note-title').value.trim();
        const content = document.getElementById('note-content').value.trim();

        if (!title || !content) return;

        const note = {
            id: Date.now().toString(),
            title: title,
            content: content,
            createdAt: new Date().toISOString()
        };

        const notes = this.getNotes();
        notes.push(note);
        localStorage.setItem('notes', JSON.stringify(notes));

        this.hideNoteInput();
        this.loadNotes();
    }

    loadNotes() {
        const notes = this.getNotes();
        const container = document.getElementById('notes-list');

        if (notes.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-color); opacity: 0.6;">No notes yet. Add your first note above!</p>';
            return;
        }

        const sortedNotes = notes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        container.innerHTML = sortedNotes.map(note => `
            <div class="note-card">
                <div class="note-header">
                    <h3 class="note-title">${note.title}</h3>
                    <button onclick="studyApp.deleteNote('${note.id}')" class="delete-btn">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="note-date">
                    ${new Date(note.createdAt).toLocaleDateString()} at ${new Date(note.createdAt).toLocaleTimeString()}
                </div>
                <div class="note-content">${note.content.replace(/\n/g, '<br>')}</div>
            </div>
        `).join('');
    }

    getNotes() {
        return JSON.parse(localStorage.getItem('notes') || '[]');
    }

    deleteNote(noteId) {
        if (confirm('Are you sure you want to delete this note?')) {
            const notes = this.getNotes();
            const filteredNotes = notes.filter(n => n.id !== noteId);
            localStorage.setItem('notes', JSON.stringify(filteredNotes));
            this.loadNotes();
        }
    }

    loadAllData() {
        // Load data for all sections
        this.loadTasks();
        this.loadCourses();
        this.loadExams();
        this.loadNotes();
    }
}

// Initialize the app when the page loads
let studyApp;
document.addEventListener('DOMContentLoaded', () => {
    studyApp = new StudyPlannerApp();
});