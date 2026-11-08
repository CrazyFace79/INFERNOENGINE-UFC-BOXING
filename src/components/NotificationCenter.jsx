import React from 'react';
import { motion } from 'framer-motion';
import { Bell, AlertTriangle, BadgePercent, TrendingUp, Info } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import Spinner from '@/components/Spinner';

const AlertIcon = ({ type, severity }) => {
  const iconProps = {
    className: `w-5 h-5 ${
      severity === 'critical' ? 'text-red-400' :
      severity === 'warning' ? 'text-yellow-400' :
      'text-blue-400'
    }`
  };

  switch (type) {
    case 'INJURY':
    case 'SHARP_ACTION':
      return <AlertTriangle {...iconProps} />;
    case 'VALUE_OPPORTUNITY':
      return <BadgePercent {...iconProps} />;
    case 'LINE_MOVEMENT':
      return <TrendingUp {...iconProps} />;
    default:
      return <Info {...iconProps} />;
  }
};

const AlertCard = ({ alert, onMarkAsRead }) => {
    const { t } = useLanguage();

    const getAlertMessage = (alert) => {
        const { alert_type, details } = alert;
        switch(alert_type) {
            case 'VALUE_OPPORTUNITY':
                return `Value Opportunity: ${details.pick} has a ${details.value_edge} edge.`;
            case 'LINE_MOVEMENT':
                return `Line Movement: ${details.competitor} odds moved by ${details.movement > 0 ? '+' : ''}${details.movement}.`;
            case 'INJURY':
                return `Injury Update: ${details.player} is now ${details.status}.`;
            default:
                return 'New notification received.';
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`flex items-start gap-4 p-4 border-l-4 rounded-r-lg ${
                alert.severity === 'critical' ? 'border-red-500 bg-red-500/10' :
                alert.severity === 'warning' ? 'border-yellow-500 bg-yellow-500/10' :
                'border-blue-500 bg-blue-500/10'
            } ${!alert.is_read ? '' : 'opacity-60'}`}
        >
            <div className="pt-1"><AlertIcon type={alert.alert_type} severity={alert.severity} /></div>
            <div className="flex-grow">
                <p className="font-semibold text-white">{getAlertMessage(alert)}</p>
                <p className="text-xs text-slate-400">
                    {new Date(alert.triggered_at).toLocaleString()}
                </p>
            </div>
            {!alert.is_read && (
                 <button onClick={() => onMarkAsRead(alert.id)} className="text-xs text-slate-400 hover:text-white transition-colors">Mark as read</button>
            )}
        </motion.div>
    );
};


const NotificationCenter = ({ alerts, loading, onMarkAsRead, onMarkAllAsRead }) => {
  const { t } = useLanguage();
  
  if (loading) {
      return <div className="flex justify-center items-center h-64"><Spinner /></div>;
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center">
        <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-slate-400" />
            <h3 className="font-bold text-white">Notifications</h3>
        </div>
        <button onClick={onMarkAllAsRead} className="text-sm text-blue-400 hover:text-blue-300">Mark all as read</button>
      </div>
      <div className="p-4 space-y-3">
        {alerts && alerts.length > 0 ? (
          alerts.map(alert => (
            <AlertCard key={alert.id} alert={alert} onMarkAsRead={onMarkAsRead} />
          ))
        ) : (
          <div className="text-center py-12 text-slate-500">
            <p>You're all caught up!</p>
            <p className="text-sm">New alerts will appear here in real-time.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationCenter;