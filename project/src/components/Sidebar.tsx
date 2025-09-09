import React from 'react';
import { 
  Home, 
  BookOpen, 
  Calendar, 
  Clock, 
  CheckSquare, 
  GraduationCap,
  FileText,
  CalendarDays
} from 'lucide-react';

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeSection, onSectionChange }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'daily-log', label: 'Daily Log', icon: BookOpen },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'courses', label: 'Courses', icon: GraduationCap },
    { id: 'timetable', label: 'Timetable', icon: CalendarDays },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'stopwatch', label: 'Stopwatch', icon: Clock },
    { id: 'syllabus', label: 'Syllabus', icon: FileText },
  ];

  return (
    <div className="bg-white h-screen w-64 shadow-lg fixed left-0 top-0 z-10">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-8">StudyPlanner</h1>
        <nav>
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => onSectionChange(item.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-all duration-200 ${
                      activeSection === item.id
                        ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;