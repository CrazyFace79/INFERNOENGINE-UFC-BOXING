import { useState, useMemo } from 'react';

export const useEventFilters = (events) => {
  const [filters, setFilters] = useState({
    sport: null, // e.g., 'ufc', 'football'
    dateRange: null, // e.g., { start: Date, end: Date }
  });

  const [sort, setSort] = useState({
    by: 'date', // 'date', 'sport', 'odds'
    direction: 'asc', // 'asc', 'desc'
  });

  const onFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const onSortChange = (key, value) => {
    setSort(prev => ({ ...prev, [key]: value }));
  };

  const filteredAndSortedEvents = useMemo(() => {
    // CRITICAL FIX: Ensure events is always an array before iterating.
    if (!Array.isArray(events)) {
      console.error("useEventFilters received a non-array value for events:", events);
      return [];
    }

    let processedEvents = [...events];

    // Filtering
    if (filters.sport) {
      processedEvents = processedEvents.filter(event => event.sport_key === filters.sport);
    }
    // Add other filters here (date range, etc.)

    // Sorting
    processedEvents.sort((a, b) => {
      if (sort.by === 'date') {
        const dateA = new Date(a.commence_time);
        const dateB = new Date(b.commence_time);
        return sort.direction === 'asc' ? dateA - dateB : dateB - dateA;
      }
      if (sort.by === 'sport') {
          return sort.direction === 'asc' 
            ? a.sport_key.localeCompare(b.sport_key)
            : b.sport_key.localeCompare(a.sport_key);
      }
      // Add other sort criteria here
      return 0;
    });

    return processedEvents;
  }, [events, filters, sort]);

  return {
    filters,
    sort,
    onFilterChange,
    onSortChange,
    filteredAndSortedEvents,
  };
};