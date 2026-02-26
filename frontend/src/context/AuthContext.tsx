import { createContext, useContext, useState, type ReactNode } from 'react';
import { Employee, findEmployee } from '../mock/users';

interface AuthContextType {
  employee: Employee | null;
  login: (id: string) => string | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  employee: null,
  login: () => null,
  logout: () => {},
});

function loadSavedEmployee(): Employee | null {
  try {
    const id = sessionStorage.getItem('loggedInEmployeeId');
    if (id) return findEmployee(id) ?? null;
  } catch { /* ignore */ }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [employee, setEmployee] = useState<Employee | null>(loadSavedEmployee);

  const login = (id: string): string | null => {
    const emp = findEmployee(id.trim());
    if (!emp) return 'Employee ID not found.';
    setEmployee(emp);
    try { sessionStorage.setItem('loggedInEmployeeId', emp.id); } catch { /* ignore */ }
    return null;
  };

  const logout = () => {
    setEmployee(null);
    try { sessionStorage.removeItem('loggedInEmployeeId'); } catch { /* ignore */ }
  };

  return (
    <AuthContext.Provider value={{ employee, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
