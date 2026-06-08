import { useEffect, useState } from 'react';
import { fetchAllNotifications, fetchPriorityInbox, markNotificationAsRead } from './api';
import type { Notification } from './api';
import { logFrontendEvent } from './logger';
import './index.css';

function App() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [priorityInbox, setPriorityInbox] = useState<Notification[]>([]);
  const [filterType, setFilterType] = useState<string>('All');
  const [loading, setLoading] = useState<boolean>(true);

  const loadData = async () => {
    setLoading(true);
    logFrontendEvent('info', 'component', 'App component mounting, loading data');
    try {
      const all = await fetchAllNotifications();
      const priority = await fetchPriorityInbox();
      setNotifications(all);
      setPriorityInbox(priority);
      logFrontendEvent('info', 'state', 'Successfully updated notification state');
    } catch (err) {
      logFrontendEvent('error', 'state', 'Failed to update notification state');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await markNotificationAsRead(id);
      await loadData(); // Reload to refresh both lists
    } catch (err) {
      console.error(err);
    }
  };

  const filteredNotifications = filterType === 'All' 
    ? notifications 
    : notifications.filter(n => n.type === filterType);

  const getTypeColor = (type: string) => {
    if (type === 'Placement') return 'var(--color-placement)';
    if (type === 'Result') return 'var(--color-result)';
    return 'var(--color-event)';
  };

  if (loading) return <div className="loading">Loading notifications...</div>;

  return (
    <div className="container">
      <header>
        <h1>Afford Medical Notifications</h1>
      </header>

      <main>
        <section className="priority-section">
          <h2>🔥 Priority Inbox (Top 10 Unread)</h2>
          {priorityInbox.length === 0 ? (
            <p className="empty-state">No unread notifications left!</p>
          ) : (
            <div className="card-list">
              {priorityInbox.map((n) => (
                <div key={n.id} className="card priority-card">
                  <div className="card-header">
                    <span className="badge" style={{ backgroundColor: getTypeColor(n.type) }}>
                      {n.type}
                    </span>
                    <span className="rank">Priority Score: {n.priorityScore}</span>
                  </div>
                  <h3>{n.title || n.message}</h3>
                  <p>{n.message}</p>
                  <div className="card-footer">
                    <small>{n.timestamp ? new Date(n.timestamp).toLocaleString() : new Date(n.createdAt!).toLocaleString()}</small>
                    <button onClick={() => handleMarkAsRead(n.id)}>Mark as Read</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="all-section">
          <div className="section-header">
            <h2>All Notifications</h2>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="filter-select">
              <option value="All">All Types</option>
              <option value="Placement">Placement</option>
              <option value="Result">Result</option>
              <option value="Event">Event</option>
            </select>
          </div>

          <div className="card-list">
            {filteredNotifications.map(n => (
              <div key={n.id} className={`card ${n.isRead ? 'read' : 'unread'}`}>
                <div className="card-header">
                  <span className="badge" style={{ backgroundColor: getTypeColor(n.type) }}>
                    {n.type}
                  </span>
                  {!n.isRead && <span className="status-dot"></span>}
                </div>
                <h3>{n.title}</h3>
                <p>{n.message}</p>
                <div className="card-footer">
                  <small>{n.createdAt ? new Date(n.createdAt).toLocaleString() : 'N/A'}</small>
                  {!n.isRead ? (
                    <button onClick={() => handleMarkAsRead(n.id)}>Mark as Read</button>
                  ) : (
                    <span className="read-text">Read</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
