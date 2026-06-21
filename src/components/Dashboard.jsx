import { useState, useEffect } from 'react';
import CalendarHeatmap from 'react-calendar-heatmap';
import 'react-calendar-heatmap/dist/styles.css';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { db } from '../db';
import { Flame, Trophy, Activity } from 'lucide-react';
import { subDays, format } from 'date-fns';

export default function Dashboard() {
  const [stats, setStats] = useState({ totalMastered: 0, streak: 0, totalSessions: 0 });
  const [heatmapData, setHeatmapData] = useState([]);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    async function loadData() {
      // Load user stats
      const user = await db.users.get(1) || { totalMastered: 0 };
      const sessions = await db.sessions.toArray();
      const vocab = await db.vocabulary.toArray();
      
      const mastered = vocab.filter(v => v.reviewStatus === 'mastered').length;
      
      // Calculate heat map
      const datesMap = {};
      sessions.forEach(s => {
        const d = s.date.split('T')[0];
        datesMap[d] = (datesMap[d] || 0) + 1;
      });
      
      const heat = Object.keys(datesMap).map(k => ({ date: k, count: datesMap[k] }));
      
      // Calculate last 7 days chart
      const last7Days = Array.from({length: 7}).map((_, i) => {
        const d = subDays(new Date(), 6 - i);
        const dStr = format(d, 'yyyy-MM-dd');
        return {
          name: format(d, 'EEE'),
          sessions: datesMap[dStr] || 0
        };
      });

      setStats({
        totalMastered: mastered,
        streak: calculateStreak(heat),
        totalSessions: sessions.length
      });
      setHeatmapData(heat);
      setChartData(last7Days);
    }
    loadData();
  }, []);

  const calculateStreak = (heat) => {
    if (!heat || heat.length === 0) return 0;
    const dates = heat.map(h => h.date).sort((a, b) => new Date(b) - new Date(a));
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    const todayStr = format(currentDate, 'yyyy-MM-dd');
    const yesterdayDate = subDays(currentDate, 1);
    const yesterdayStr = format(yesterdayDate, 'yyyy-MM-dd');
    
    if (!dates.includes(todayStr) && !dates.includes(yesterdayStr)) {
        return 0; // No practice today or yesterday
    }
    
    let checkDate = dates.includes(todayStr) ? currentDate : yesterdayDate;
    
    for (let i = 0; i < 365; i++) {
        const checkStr = format(checkDate, 'yyyy-MM-dd');
        if (dates.includes(checkStr)) {
            streak++;
            checkDate = subDays(checkDate, 1);
        } else {
            break;
        }
    }
    return streak;
  };

  return (
    <div className="main-content">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Trophy size={32} color="var(--warning-color)" style={{ marginBottom: '0.5rem' }} />
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.totalMastered}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Mastered</div>
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Flame size={32} color="var(--danger-color)" style={{ marginBottom: '0.5rem' }} />
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.streak}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Day Streak</div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title"><Activity size={20} /> Practice Heatmap</h2>
        <div style={{ marginTop: '1rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
          <div style={{ minWidth: '600px' }}>
            <CalendarHeatmap
              startDate={subDays(new Date(), 90)}
              endDate={new Date()}
              values={heatmapData}
              classForValue={(value) => {
                if (!value || value.count === 0) return 'color-empty';
                return `color-scale-${Math.min(value.count, 4)}`;
              }}
            />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">Last 7 Days Activity</h2>
        <div style={{ height: '200px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip cursor={{fill: 'var(--surface-hover)'}} contentStyle={{ backgroundColor: 'var(--surface-color)', border: 'none', borderRadius: '8px' }} />
              <Bar dataKey="sessions" fill="var(--primary-color)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
