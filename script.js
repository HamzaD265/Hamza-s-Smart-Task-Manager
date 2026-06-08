// 1. استدعاء عناصر الواجهة بدقة
const taskTitle = document.getElementById('task-title');
const taskDesc = document.getElementById('task-desc');
const taskHours = document.getElementById('task-hours');
const taskMinutes = document.getElementById('task-minutes');
const addTaskBtn = document.getElementById('add-task-btn');
const tasksGrid = document.getElementById('tasks-grid');
const taskCount = document.getElementById('task-count');
const alarmSound = document.getElementById('alarm-sound');

let tasks = [];

function updateCounter() {
    taskCount.textContent = tasks.length;
}

// 2. طلب إذن إرسال الإشعارات الخارجية بمجرد فتح الموقع
if (Notification.permission !== "granted" && Notification.permission !== "denied") {
    Notification.requestPermission();
}

// 3. دالة تشغيل زرار الإضافة
addTaskBtn.addEventListener('click', () => {
    const title = taskTitle.value.trim();
    const desc = taskDesc.value.trim();
    const hours = parseInt(taskHours.value) || 0;
    const minutes = parseInt(taskMinutes.value) || 0;

    // شرط التأكد من ملء البيانات
    if (title === '' || desc === '') {
        alert('برجاء كتابة عنوان وتفاصيل المهمة أولاً!');
        return;
    }

    // حساب إجمالي الثواني للعد التنازلي
    const totalSeconds = (hours * 3600) + (minutes * 60);

    if (totalSeconds <= 0) {
        alert('برجاء تحديد مدة المؤقت (ساعات أو دقائق) أولاً!');
        return;
    }

    const newTask = {
        id: Date.now(),
        title: title,
        desc: desc,
        remainingSeconds: totalSeconds,
        timerInterval: null
    };

    tasks.push(newTask);
    createTaskCard(newTask);
    updateCounter();

    // تفريغ الحقول بعد الإضافة الناجحة
    taskTitle.value = '';
    taskDesc.value = '';
    taskHours.value = '';
    taskMinutes.value = '';
});

// 4. بناء كارت المهمة وتفعيل التايمر التنازلي
function createTaskCard(task) {
    const card = document.createElement('div');
    card.classList.add('task-card');

    card.innerHTML = `
        <div>
            <h3>${task.title}</h3>
            <p>${task.desc}</p>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; width: 100%; margin-top: 10px;">
            <span class="task-time-display" id="timer-${task.id}">⏳ جاري بدء العداد...</span>
            <button class="complete-btn">تم ✅</button>
        </div>
    `;

    tasksGrid.appendChild(card);
    const timerDisplay = document.getElementById(`timer-${task.id}`);

    // بدء العداد التنازلي التلقائي بالثواني
    task.timerInterval = setInterval(() => {
        task.remainingSeconds--;

        // عند انتهاء الوقت تماماً لـ 00:00
        if (task.remainingSeconds <= 0) {
            clearInterval(task.timerInterval);
            timerDisplay.textContent = "⏰ انتهى الوقت!";
            timerDisplay.style.color = "#ef4444";
            
            card.style.backgroundColor = "#3f1f1f";

            // أ. إرسال الإشعار الخارجي لنظام الويندوز بالإجبار 👈
            if (Notification.permission === "granted") {
                try {
                    new Notification(`⏰ حان ميعاد: ${task.title}`, {
                        body: task.desc,
                        icon: "https://flaticon.com"
                    });
                } catch (err) {
                    console.log("خطأ في الإشعار:", err);
                }
            }

            // ب. تشغيل جرس التنبيه وتكراره بشكل مستمر
            alarmSound.loop = true;
            alarmSound.play().catch(e => console.log("المتصفح حظر الصوت تلقائياً"));

            // ج. إظهار رسالة الموافقة داخل الموقع لإيقاف الرنين
            setTimeout(() => {
                alert(`⏰ انتهى مؤقت مهمتك الحالية:\n[ ${task.title} ]\n\nاضغط موافق لإيقاف جرس التنبيه.`);
                alarmSound.pause();
                alarmSound.currentTime = 0;
            }, 200);
            return;
        }

        // حساب الساعات والدقائق والثواني المتبقية للعرض للكارت الحالي
        const hrs = Math.floor(task.remainingSeconds / 3600);
        const mins = Math.floor((task.remainingSeconds % 3600) / 60);
        const secs = task.remainingSeconds % 60;

        const displayHrs = hrs > 0 ? String(hrs).padStart(2, '0') + ':' : '';
        timerDisplay.textContent = `⏳ متبقي: ${displayHrs}${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }, 1000);

    // تفعيل زرار "تم" للحذف تلقائياً بحركة ناعمة وإيقاف التايمر من الذاكرة
    const completeBtn = card.querySelector('.complete-btn');
    completeBtn.addEventListener('click', () => {
        clearInterval(task.timerInterval);
        card.classList.add('fade-out');
        setTimeout(() => {
            card.remove();
            tasks = tasks.filter(t => t.id !== task.id);
            updateCounter();
        }, 300);
    });
}
// قاموس النصوص باللغتين
const translations = {
    ar: {
        title: "منظم المهام الذكي 🚀",
        taskTitlePlaceholder: "عنوان المهمة الرئيسي...",
        taskDescPlaceholder: "اكتب تفاصيل المهمة هنا...",
        timerLabel: "اضبط مدة التايمر للعد التنازلي:",
        hoursPlaceholder: "ساعة",
        minutesPlaceholder: "دقيقة",
        addBtn: "إضافة المهمة المتقدمة",
        statusText: "المهام المتبقية: "
    },
    en: {
        title: "Smart Task Manager 🚀",
        taskTitlePlaceholder: "Main task title...",
        taskDescPlaceholder: "Write task details here...",
        timerLabel: "Set timer duration for countdown:",
        hoursPlaceholder: "Hours",
        minutesPlaceholder: "Minutes",
        addBtn: "Add Advanced Task",
        statusText: "Remaining Tasks: "
    }
};

let currentLang = 'ar'; // اللغة الافتراضية للموقع

function toggleLanguage() {
    // التبديل بين اللغتين
    currentLang = currentLang === 'ar' ? 'en' : 'ar';
    
    // تحديث الشكل النشط داخل شريط اللغة والاتجاه العام
    const arOption = document.getElementById('lang-ar');
    const enOption = document.getElementById('lang-en');
    
    if (currentLang === 'en') {
        enOption.classList.add('active');
        arOption.classList.remove('active');
        document.body.style.direction = "ltr";
    } else {
        arOption.classList.add('active');
        enOption.classList.remove('active');
        document.body.style.direction = "rtl";
    }

    // تحديث النصوص في الواجهة
    document.querySelector('.app-container h1').innerText = translations[currentLang].title;
    document.getElementById('task-title').placeholder = translations[currentLang].taskTitlePlaceholder;
    document.getElementById('task-desc').placeholder = translations[currentLang].taskDescPlaceholder;
    document.querySelector('.time-setter label').innerText = translations[currentLang].timerLabel;
    document.getElementById('task-hours').placeholder = translations[currentLang].hoursPlaceholder;
    document.getElementById('task-minutes').placeholder = translations[currentLang].minutesPlaceholder;
    document.getElementById('add-task-btn').innerText = translations[currentLang].addBtn;
    
    // تحديث نص حالة المهام المتبقية بشكل آمن
    const statusCount = document.getElementById('task-count');
    if (statusCount) {
        const currentCount = statusCount.innerText;
        document.querySelector('.status-bar p').innerHTML = `${translations[currentLang].statusText} <span id="task-count">${currentCount}</span>`;
    }
}


