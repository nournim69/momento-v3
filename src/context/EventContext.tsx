import { createContext, useContext, ReactNode, useState } from 'react';
import { EventDoc } from '../types';

interface EventContextType {
  event: EventDoc | null;
  setEvent: (event: EventDoc | null) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}

const EventContext = createContext<EventContextType | null>(null);

export function useEvent() {
  const context = useContext(EventContext);
  if (!context) throw new Error('useEvent must be used within EventProvider');
  return context;
}

export function EventProvider({ children }: { children: ReactNode }) {
  const [event, setEvent] = useState<EventDoc | null>(null);
  const [loading, setLoading] = useState(true);

  return (
    <EventContext.Provider value={{ event, setEvent, loading, setLoading }}>
      {children}
    </EventContext.Provider>
  );
}
