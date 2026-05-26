import { createContext, useContext, useReducer, useCallback } from 'react';
import API from '../api/axios';

const TransactionContext = createContext();

const initialState = {
  transactions: [],
  summary: null,
  page: 1,
  pages: 1,
  total: 0,
  loading: false,
  error: null,
};

function transactionReducer(state, action) {
  switch (action.type) {
    case 'FETCH_REQUEST':
      return { ...state, loading: true, error: null };
    case 'FETCH_SUCCESS':
      return {
        ...state,
        loading: false,
        transactions: action.payload.transactions,
        page: action.payload.page,
        pages: action.payload.pages,
        total: action.payload.total,
      };
    case 'FETCH_FAILURE':
      return { ...state, loading: false, error: action.payload };
    case 'SET_SUMMARY':
      return { ...state, summary: action.payload };
    case 'ADD_TRANSACTION':
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
        total: state.total + 1,
      };
    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t._id === action.payload._id ? action.payload : t
        ),
      };
    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter((t) => t._id !== action.payload),
        total: state.total - 1,
      };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
}

export function TransactionProvider({ children }) {
  const [state, dispatch] = useReducer(transactionReducer, initialState);

  const fetchTransactions = useCallback(async (params = {}) => {
    dispatch({ type: 'FETCH_REQUEST' });
    try {
      const { data } = await API.get('/transactions', { params });
      dispatch({ type: 'FETCH_SUCCESS', payload: data });
      return data;
    } catch (error) {
      dispatch({
        type: 'FETCH_FAILURE',
        payload: error.response?.data?.message || 'Failed to fetch transactions',
      });
    }
  }, []);

  const fetchSummary = useCallback(async () => {
    try {
      const { data } = await API.get('/transactions/summary');
      dispatch({ type: 'SET_SUMMARY', payload: data });
      return data;
    } catch (error) {
      console.error('Failed to fetch summary:', error);
    }
  }, []);

  const createTransaction = useCallback(async (transactionData) => {
    try {
      const { data } = await API.post('/transactions', transactionData);
      dispatch({ type: 'ADD_TRANSACTION', payload: data });
      return data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create transaction';
      throw new Error(message);
    }
  }, []);

  const updateTransaction = useCallback(async (id, transactionData) => {
    try {
      const { data } = await API.put(`/transactions/${id}`, transactionData);
      dispatch({ type: 'UPDATE_TRANSACTION', payload: data });
      return data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update transaction';
      throw new Error(message);
    }
  }, []);

  const deleteTransaction = useCallback(async (id) => {
    try {
      await API.delete(`/transactions/${id}`);
      dispatch({ type: 'DELETE_TRANSACTION', payload: id });
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete transaction';
      throw new Error(message);
    }
  }, []);

  return (
    <TransactionContext.Provider
      value={{
        ...state,
        fetchTransactions,
        fetchSummary,
        createTransaction,
        updateTransaction,
        deleteTransaction,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransactions must be used within TransactionProvider');
  }
  return context;
}

export default TransactionContext;
