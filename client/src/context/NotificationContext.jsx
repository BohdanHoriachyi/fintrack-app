import { createContext, useContext, useReducer, useCallback } from 'react';

const NotificationContext = createContext();

const initialState = {
  notifications: [],
};

let nextId = 0;

function notificationReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return {
        notifications: [...state.notifications, action.payload],
      };
    case 'REMOVE':
      return {
        notifications: state.notifications.filter((n) => n.id !== action.payload),
      };
    case 'MARK_EXITING':
      return {
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, exiting: true } : n
        ),
      };
    default:
      return state;
  }
}

export function NotificationProvider({ children }) {
  const [state, dispatch] = useReducer(notificationReducer, initialState);

  const addNotification = useCallback(({ type = 'info', title, message, duration = 5000 }) => {
    const id = ++nextId;

    dispatch({
      type: 'ADD',
      payload: { id, type, title, message, exiting: false },
    });

    // Auto-dismiss
    if (duration > 0) {
      setTimeout(() => {
        dispatch({ type: 'MARK_EXITING', payload: id });
        setTimeout(() => {
          dispatch({ type: 'REMOVE', payload: id });
        }, 300);
      }, duration);
    }

    return id;
  }, []);

  const removeNotification = useCallback((id) => {
    dispatch({ type: 'MARK_EXITING', payload: id });
    setTimeout(() => {
      dispatch({ type: 'REMOVE', payload: id });
    }, 300);
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications: state.notifications,
        addNotification,
        removeNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
}

export default NotificationContext;
