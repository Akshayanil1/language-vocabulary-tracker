import { useState } from 'react';
import Dashboard from './components/Dashboard';
import VocabularyManager from './components/VocabularyManager';
import PracticeSession from './components/PracticeSession';
import { Home, BookOpen, Mic } from 'lucide-react';

function App() {
  const [currentTab, setCurrentTab] = useState('dashboard');

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-title">Language Tracker</div>
      </header>

      {currentTab === 'dashboard' && <Dashboard />}
      {currentTab === 'vocabulary' && <VocabularyManager />}
      {currentTab === 'practice' && <PracticeSession />}

      <nav className="bottom-nav">
        <button 
          className={`nav-item ${currentTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setCurrentTab('dashboard')}
        >
          <Home size={24} />
          <span>Dashboard</span>
        </button>
        <button 
          className={`nav-item ${currentTab === 'vocabulary' ? 'active' : ''}`}
          onClick={() => setCurrentTab('vocabulary')}
        >
          <BookOpen size={24} />
          <span>Vocabulary</span>
        </button>
        <button 
          className={`nav-item ${currentTab === 'practice' ? 'active' : ''}`}
          onClick={() => setCurrentTab('practice')}
        >
          <Mic size={24} />
          <span>Practice</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
